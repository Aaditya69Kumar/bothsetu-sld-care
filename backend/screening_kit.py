from datetime import datetime
from typing import Any, Dict, List, Optional

SCREENING_NOTICE = (
    "This is a screening result, not a diagnosis. Signs can also come from "
    "vision, hearing, attention, language or teaching gaps."
)
VISION_HEARING_STEP = (
    "Schedule a vision and hearing check to rule out eyesight or hearing factors."
)

AREA_META: Dict[str, Dict[str, str]] = {
    "dyslexia": {
        "title": "Dyslexia (reading and spelling)",
        "short_title": "Reading",
        "card_label": "Reading (dyslexia)",
    },
    "dysgraphia": {
        "title": "Dysgraphia (handwriting and written work)",
        "short_title": "Writing",
        "card_label": "Writing (dysgraphia)",
    },
    "dyscalculia": {
        "title": "Dyscalculia (numbers and maths)",
        "short_title": "Maths",
        "card_label": "Maths (dyscalculia)",
    },
}

SCREENING_QUESTIONS: Dict[str, List[Dict[str, Any]]] = {
    "dyslexia": [
        {"id": "dys_1", "number": 1, "area": "dyslexia", "text": "Reads much more slowly than classmates."},
        {"id": "dys_2", "number": 2, "area": "dyslexia", "text": "Guesses words from the first letter or the picture."},
        {"id": "dys_3", "number": 3, "area": "dyslexia", "text": "Struggles to sound out new or made-up words."},
        {"id": "dys_4", "number": 4, "area": "dyslexia", "text": "Confuses similar-looking letters or words (b/d, was/saw)."},
        {"id": "dys_5", "number": 5, "area": "dyslexia", "text": "Skips or repeats words or lines while reading."},
        {"id": "dys_6", "number": 6, "area": "dyslexia", "text": "Spells the same word differently on the same page."},
        {"id": "dys_7", "number": 7, "area": "dyslexia", "text": "Forgets spellings soon after learning them."},
        {"id": "dys_8", "number": 8, "area": "dyslexia", "text": "Has trouble hearing or making rhymes."},
        {"id": "dys_9", "number": 9, "area": "dyslexia", "text": "Has trouble breaking a word into separate sounds."},
        {"id": "dys_10", "number": 10, "area": "dyslexia", "text": "Mixes up the order of sounds in long words when speaking."},
        {"id": "dys_11", "number": 11, "area": "dyslexia", "text": "Takes long to recall the names of familiar things, letters or colours."},
        {"id": "dys_12", "number": 12, "area": "dyslexia", "text": "Understands a story heard aloud far better than one read alone."},
        {"id": "dys_13", "number": 13, "area": "dyslexia", "text": "Avoids or gets upset about reading aloud."},
        {"id": "dys_14", "number": 14, "area": "dyslexia", "text": "Finds it hard to remember sequences such as days or months."},
        {"id": "dys_15", "number": 15, "area": "dyslexia", "text": "Loses the meaning of a passage because reading takes so much effort."},
    ],
    "dysgraphia": [
        {"id": "dyg_1", "number": 1, "area": "dysgraphia", "text": "Holds the pencil in an awkward or very tight grip."},
        {"id": "dyg_2", "number": 2, "area": "dysgraphia", "text": "Complains of hand pain or tiredness after little writing."},
        {"id": "dyg_3", "number": 3, "area": "dysgraphia", "text": "Writes much more slowly than classmates."},
        {"id": "dyg_4", "number": 4, "area": "dysgraphia", "text": "Writes letters of uneven size."},
        {"id": "dyg_5", "number": 5, "area": "dysgraphia", "text": "Leaves uneven or no spaces between words."},
        {"id": "dyg_6", "number": 6, "area": "dysgraphia", "text": "Cannot keep writing on the line or within margins."},
        {"id": "dyg_7", "number": 7, "area": "dysgraphia", "text": "Forms the same letter in different ways."},
        {"id": "dyg_8", "number": 8, "area": "dysgraphia", "text": "Mixes capital and small letters in the middle of words."},
        {"id": "dyg_9", "number": 9, "area": "dysgraphia", "text": "Writing is hard to read, even to the child."},
        {"id": "dyg_10", "number": 10, "area": "dysgraphia", "text": "Makes many errors when copying from the board or a book."},
        {"id": "dyg_11", "number": 11, "area": "dysgraphia", "text": "Explains ideas well aloud but writes very little."},
        {"id": "dyg_12", "number": 12, "area": "dysgraphia", "text": "Leaves out letters or words while writing."},
        {"id": "dyg_13", "number": 13, "area": "dysgraphia", "text": "Has trouble organising sentences and punctuation on paper."},
        {"id": "dyg_14", "number": 14, "area": "dysgraphia", "text": "Has difficulty with buttons, laces, scissors or drawing shapes."},
        {"id": "dyg_15", "number": 15, "area": "dysgraphia", "text": "Avoids writing tasks or gets upset about them."},
    ],
    "dyscalculia": [
        {"id": "dyc_1", "number": 1, "area": "dyscalculia", "text": "Cannot quickly tell which of two numbers is bigger."},
        {"id": "dyc_2", "number": 2, "area": "dyscalculia", "text": "Counts small groups one by one instead of seeing how many."},
        {"id": "dyc_3", "number": 3, "area": "dyscalculia", "text": "Still uses fingers for simple sums when classmates do not."},
        {"id": "dyc_4", "number": 4, "area": "dyscalculia", "text": "Forgets basic addition and times facts despite practice."},
        {"id": "dyc_5", "number": 5, "area": "dyscalculia", "text": "Has trouble counting backwards or skip counting."},
        {"id": "dyc_6", "number": 6, "area": "dyscalculia", "text": "Confuses the signs +, −, × and ÷."},
        {"id": "dyc_7", "number": 7, "area": "dyscalculia", "text": "Does not grasp place value (for example, 52 versus 25)."},
        {"id": "dyc_8", "number": 8, "area": "dyscalculia", "text": "Reverses or misorders digits when reading or writing numbers."},
        {"id": "dyc_9", "number": 9, "area": "dyscalculia", "text": "Loses track of the steps in a calculation."},
        {"id": "dyc_10", "number": 10, "area": "dyscalculia", "text": "Cannot judge whether an answer is roughly sensible."},
        {"id": "dyc_11", "number": 11, "area": "dyscalculia", "text": "Struggles to turn a word problem into a sum."},
        {"id": "dyc_12", "number": 12, "area": "dyscalculia", "text": "Has trouble reading an analogue clock or judging time."},
        {"id": "dyc_13", "number": 13, "area": "dyscalculia", "text": "Has trouble handling money and change."},
        {"id": "dyc_14", "number": 14, "area": "dyscalculia", "text": "Cannot place numbers roughly correctly on a number line."},
        {"id": "dyc_15", "number": 15, "area": "dyscalculia", "text": "Shows strong worry or avoidance around maths."},
    ],
}

VALUE_TO_LABEL = {0: "Never", 1: "Sometimes", 2: "Often"}


def get_assessed_areas(test_type: str) -> List[str]:
    normalized = (test_type or "").lower()
    if "dyslexia" in normalized:
        return ["dyslexia"]
    if "dysgraphia" in normalized:
        return ["dysgraphia"]
    if "dyscalculia" in normalized:
        return ["dyscalculia"]
    return ["dyslexia", "dysgraphia", "dyscalculia"]


def get_result_level(score: int) -> Dict[str, str]:
    if score >= 18:
        return {
            "level": "Many signs",
            "next_step": "Book an assessment with a clinical or educational psychologist",
            "short_next_step": "Book a specialist assessment",
        }
    if score >= 10:
        return {
            "level": "Some signs",
            "next_step": "Talk to the teacher, give extra support, repeat in 3 months",
            "short_next_step": "Talk to the teacher, repeat in 3 months",
        }
    return {
        "level": "Few signs",
        "next_step": "Keep an eye on progress",
        "short_next_step": "Keep an eye on progress",
    }


def _extract_answer_value(raw: Any) -> Optional[int]:
    if isinstance(raw, int) and raw in (0, 1, 2):
        return raw
    if isinstance(raw, dict):
        val = raw.get("value")
        if isinstance(val, int) and val in (0, 1, 2):
            return val
    return None


def evaluate_screening(
    test_type: str,
    answers: Dict[str, Any],
    child: Optional[Dict[str, Any]] = None,
    details: Optional[Dict[str, Any]] = None,
    strengths: str = "",
    parent_consent: bool = True,
) -> Dict[str, Any]:
    if not parent_consent:
        raise ValueError("Parent or guardian consent is required before saving screening data.")

    assessed_areas = get_assessed_areas(test_type)
    missing_questions: List[str] = []

    area_scores: Dict[str, Optional[int]] = {
        "dyslexia": None,
        "dysgraphia": None,
        "dyscalculia": None,
    }
    area_results: Dict[str, Any] = {}
    signs_noticed: List[Dict[str, Any]] = []
    normalized_answers: Dict[str, Dict[str, Any]] = {}
    summary_lines: List[str] = []
    next_steps: List[str] = []

    for area in assessed_areas:
        questions = SCREENING_QUESTIONS[area]
        total = 0
        for q in questions:
            qid = q["id"]
            val = _extract_answer_value(answers.get(qid))
            if val is None:
                missing_questions.append(qid)
                continue
            total += val
            normalized_answers[qid] = {
                "area": area,
                "number": q["number"],
                "question": q["text"],
                "value": val,
                "label": VALUE_TO_LABEL[val],
            }
            if val == 2:
                signs_noticed.append({
                    "id": qid,
                    "number": q["number"],
                    "area": area,
                    "area_title": AREA_META[area]["title"],
                    "question": q["text"],
                })

        level_info = get_result_level(total)
        area_scores[area] = total
        area_results[area] = {
            "area": area,
            "title": AREA_META[area]["title"],
            "card_label": AREA_META[area]["card_label"],
            "short_title": AREA_META[area]["short_title"],
            "score": total,
            "max_score": 30,
            "level": level_info["level"],
            "next_step": level_info["next_step"],
            "short_next_step": level_info["short_next_step"],
        }

        short_title = AREA_META[area]["short_title"]
        level_lower = level_info["level"].lower()
        if total >= 18:
            summary_lines.append(
                f"{short_title}: {level_lower} ({total}/30). We recommend an assessment by a qualified specialist."
            )
        else:
            summary_lines.append(
                f"{short_title}: {level_lower} ({total}/30). {level_info['next_step']}."
            )

        step_line = f"{AREA_META[area]['short_title']}: {level_info['next_step']}."
        if step_line not in next_steps:
            next_steps.append(step_line)

    if missing_questions:
        raise ValueError(
            f"Please answer all checklist questions before viewing results ({len(missing_questions)} unanswered)."
        )

    next_steps.append(VISION_HEARING_STEP)

    merged_details = {
        "child_name": (details or {}).get("child_name") or (child or {}).get("full_name") or "Learner",
        "age": (details or {}).get("age") if (details or {}).get("age") is not None else (child or {}).get("age", 8),
        "class_grade": (details or {}).get("class_grade") or (child or {}).get("class_grade") or "",
        "language_of_instruction": (details or {}).get("language_of_instruction")
        or (child or {}).get("preferred_language")
        or "English",
        "date": (details or {}).get("date") or datetime.now().strftime("%d %b %Y"),
        "respondent_name": (details or {}).get("respondent_name") or "",
        "respondent_role": (details or {}).get("respondent_role") or "Parent",
        "known_duration": (details or {}).get("known_duration") or "At least 6 months",
    }

    return {
        "assessed_areas": assessed_areas,
        "dyslexia_score": area_scores["dyslexia"],
        "dysgraphia_score": area_scores["dysgraphia"],
        "dyscalculia_score": area_scores["dyscalculia"],
        "area_results": area_results,
        "details": merged_details,
        "signs_noticed": signs_noticed,
        "strengths": (strengths or "").strip(),
        "next_steps": next_steps,
        "notice": SCREENING_NOTICE,
        "parent_consent": bool(parent_consent),
        "answers": normalized_answers,
        "summary": " ".join(summary_lines),
        "summary_lines": summary_lines,
        "score_scale": "points_30",
    }
