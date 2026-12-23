import json
from pathlib import Path

from fastapi.testclient import TestClient

import database
from main import app
from screening_kit import SCREENING_QUESTIONS


def _build_answers(areas, value_map=None):
    answers = {}
    for area in areas:
        for q in SCREENING_QUESTIONS[area]:
            val = value_map.get(q["id"], 1) if value_map else 1
            answers[q["id"]] = {
                "area": area,
                "number": q["number"],
                "question": q["text"],
                "value": val,
                "label": {0: "Never", 1: "Sometimes", 2: "Often"}[val],
            }
    return answers


def test_screening_questions_counts():
    client = TestClient(app)
    res = client.get("/api/screenings/questions")
    assert res.status_code == 200
    questions = res.json()["questions"]
    assert len(questions["dyslexia"]) == 15
    assert len(questions["dysgraphia"]) == 15
    assert len(questions["dyscalculia"]) == 15


def test_blank_question_and_consent_validation(tmp_path, monkeypatch):
    temp_db = tmp_path / "data_store.json"
    temp_db.write_text(json.dumps(database.DEFAULT_DATA), encoding="utf-8")
    monkeypatch.setattr(database, "DB_FILE", str(temp_db))
    monkeypatch.setattr(database, "supabase_client", None)

    client = TestClient(app)

    # Missing consent should fail with 400
    res_no_consent = client.post(
        "/api/screenings/submit",
        json={
            "child_id": "child_test_1",
            "test_type": "Dyslexia Test",
            "answers": _build_answers(["dyslexia"]),
            "parent_consent": False,
        },
    )
    assert res_no_consent.status_code == 400

    # Blank question should fail with 400
    partial_answers = _build_answers(["dyslexia"])
    partial_answers.pop("dys_15")
    res_blank = client.post(
        "/api/screenings/submit",
        json={
            "child_id": "child_test_1",
            "test_type": "Dyslexia Test",
            "answers": partial_answers,
            "parent_consent": True,
        },
    )
    assert res_blank.status_code == 400
    assert "unanswered" in res_blank.json()["detail"].lower()


def test_combined_and_single_tests_store_all_attempts_and_delete(tmp_path, monkeypatch):
    temp_db = tmp_path / "data_store.json"
    temp_db.write_text(json.dumps(database.DEFAULT_DATA), encoding="utf-8")
    monkeypatch.setattr(database, "DB_FILE", str(temp_db))
    monkeypatch.setattr(database, "supabase_client", None)

    client = TestClient(app)

    # 1. All-in-One combined test: 21/30 dyslexia (Many signs), 13/30 dysgraphia (Some signs), 5/30 dyscalculia (Few signs)
    value_map = {}
    for idx, q in enumerate(SCREENING_QUESTIONS["dyslexia"]):
        value_map[q["id"]] = 2 if idx < 6 else (1 if idx < 15 else 0)  # 6*2 + 9*1 = 21
    for idx, q in enumerate(SCREENING_QUESTIONS["dysgraphia"]):
        value_map[q["id"]] = 1 if idx < 13 else 0  # 13
    for idx, q in enumerate(SCREENING_QUESTIONS["dyscalculia"]):
        value_map[q["id"]] = 1 if idx < 5 else 0  # 5

    res1 = client.post(
        "/api/screenings/submit",
        json={
            "child_id": "child_test_1",
            "test_type": "All-in-One Test",
            "answers": _build_answers(["dyslexia", "dysgraphia", "dyscalculia"], value_map),
            "details": {
                "child_name": "Aarav",
                "age": 8,
                "class_grade": "3",
                "language_of_instruction": "English",
                "respondent_name": "Parent A",
                "respondent_role": "Parent",
                "known_duration": "More than 5 years",
            },
            "strengths": "Great at storytelling and drawing",
            "parent_consent": True,
        },
    )
    assert res1.status_code == 200
    data1 = res1.json()
    assert data1["dyslexia_score"] == 21
    assert data1["dysgraphia_score"] == 13
    assert data1["dyscalculia_score"] == 5
    assert data1["area_results"]["dyslexia"]["level"] == "Many signs"
    assert data1["area_results"]["dysgraphia"]["level"] == "Some signs"
    assert data1["area_results"]["dyscalculia"]["level"] == "Few signs"
    assert len(data1["signs_noticed"]) == 6  # 6 'Often' answers
    assert "Reading: many signs (21/30)" in data1["summary"]
    assert len(data1["attempts"]) == 1

    # 2. Second test: Dyscalculia-only test -> BOTH attempts must remain stored
    res2 = client.post(
        "/api/screenings/submit",
        json={
            "child_id": "child_test_1",
            "test_type": "Dyscalculia Test",
            "answers": _build_answers(["dyscalculia"], {q["id"]: 0 for q in SCREENING_QUESTIONS["dyscalculia"]}),
            "details": {"child_name": "Aarav", "age": 8},
            "strengths": "Improved confidence",
            "parent_consent": True,
        },
    )
    assert res2.status_code == 200
    data2 = res2.json()
    assert data2["dyscalculia_score"] == 0
    assert data2["dyslexia_score"] is None
    assert len(data2["attempts"]) == 2

    # 3. Verify history endpoint returns both attempts
    hist = client.get("/api/screenings/history/child_test_1")
    assert hist.status_code == 200
    assert len(hist.json()) == 2

    # 4. Delete single attempt
    del_one = client.delete(f"/api/screenings/attempt/{data2['id']}")
    assert del_one.status_code == 200
    hist_after = client.get("/api/screenings/history/child_test_1").json()
    assert len(hist_after) == 1
    assert hist_after[0]["id"] == data1["id"]

    # 5. Delete all child screenings
    del_all = client.delete("/api/screenings/child/child_test_1")
    assert del_all.status_code == 200
    assert del_all.json()["deleted_count"] == 1
    rep_after = client.get("/api/screenings/report/child_test_1").json()
    assert rep_after["has_report"] is False
