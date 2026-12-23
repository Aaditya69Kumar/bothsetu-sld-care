import sys
import os
import time
from fastapi import HTTPException

sys.path.append(os.path.dirname(__file__))

from main import (
    app, sign_up, sign_in, update_profile, upload_avatar, create_child,
    list_children, get_current_user, get_screening_report,
    request_signup_otp, resend_signup_otp, verify_signup_otp,
    verify_session, logout_session,
    get_games_summary, get_game_progress, save_game_progress,
    record_game_attempt, get_game_history, reset_game_progress,
)
from models import (
    UserCreate, UserLogin, UserUpdate, ChildCreate,
    SignupOtpRequest, SignupOtpResend, SignupOtpVerify,
    GameAttemptCreate, GameProgressSave,
)
import database as db_mod
from database import Database, load_data, save_data, supabase_client

def test_full_flow():
    print("=== 1. VERIFY UNIQUE EMAIL ENFORCEMENT & PARENT SIGN UP ===")
    ts = int(time.time() * 1000)
    test_email = f"parent_{ts}@sldcare.org"
    test_phone = f"+91912{ts % 10000000:07d}"
    p_data = UserCreate(name="Sunita Rao", email=test_email, password="password123", role="Parent")
    orig_supabase = db_mod.supabase_client
    db_mod.supabase_client = None
    try:
        p_res = sign_up(p_data)
        assert p_res["user"]["name"] == "Sunita Rao"
        assert p_res["user"]["email"] == test_email
        assert p_res["user"]["avatar_url"] == "" # No default photo for parent
        print(f"✓ Parent Account Created successfully: {p_res['user']['name']} ({p_res['user']['email']})")

        # Now verify that duplicate email is strictly rejected
        print("\n=== 2. VERIFY DUPLICATE EMAIL REJECTION ===")
        duplicate_caught = False
        try:
            dup_data = UserCreate(name="Another Person", email=test_email, password="different_password", role="Parent")
            sign_up(dup_data)
        except HTTPException as e:
            assert e.status_code == 400
            assert "already exists" in e.detail.lower()
            duplicate_caught = True
            print(f"✓ Strictly blocked duplicate email: '{e.detail}'")

        assert duplicate_caught, "Duplicate email should have been rejected with HTTP 400!"

        print("\n=== 3. VERIFY SIGN IN WITH REGISTERED EMAIL ===")
        login_res = sign_in(UserLogin(email=test_email, password="password123"))
        assert login_res["user"]["name"] == "Sunita Rao"
        print(f"✓ Sign in successful for registered user: {login_res['user']['name']}")

        print("\n=== 4. VERIFY PROFILE EDITING ===")
        edit_data = UserUpdate(
            name="Sunita Rao Sharma",
            phone=test_phone,
            bio="Mother of two, dedicated to multisensory learning."
        )
        edit_res = update_profile(edit_data)
        assert edit_res["name"] == "Sunita Rao Sharma"
        assert edit_res["phone"] == test_phone
        assert edit_res["bio"] == "Mother of two, dedicated to multisensory learning."
        print(f"✓ Profile updated successfully: {edit_res['name']}, {edit_res['phone']}")

        print("\n=== 5. VERIFY CUSTOM AVATAR UPLOAD ===")
        mock_avatar_data_url = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
        avatar_res = upload_avatar({"avatar_url": mock_avatar_data_url})
        assert avatar_res["avatar_url"] == mock_avatar_data_url
        current_u = get_current_user()
        assert current_u["avatar_url"] == mock_avatar_data_url
        print("✓ Custom profile picture uploaded and saved successfully!")

        print("\n=== 6. VERIFY CHILD CREATION WITH GENDER & DEFAULT BOY/GIRL AVATAR ===")
        c_boy = ChildCreate(
            full_name="Kabir Sharma",
            dob="18 / 09 / 2015",
            class_grade="4",
            gender="Boy",
            school_name="Heritage School",
            preferred_language="English, Hindi",
            about="Enjoys hands-on geometry, drawing and building blocks."
        )
        res_boy = create_child(c_boy)
        assert res_boy["full_name"] == "Kabir Sharma"
        assert res_boy["gender"] == "Boy"
        assert res_boy["avatar_url"] == "/assets/aarav.png"
        print(f"✓ Boy child created with Aarav avatar: {res_boy['full_name']} -> {res_boy['avatar_url']}")

        c_girl = ChildCreate(
            full_name="Meera Sharma",
            dob="10 / 12 / 2016",
            class_grade="3",
            gender="Girl",
            school_name="Heritage School",
            preferred_language="English",
            about="Enjoys reading and phonics games."
        )
        res_girl = create_child(c_girl)
        assert res_girl["full_name"] == "Meera Sharma"
        assert res_girl["gender"] == "Girl"
        assert res_girl["avatar_url"] == "/assets/anaya.png"
        print(f"✓ Girl child created with Anaya avatar: {res_girl['full_name']} -> {res_girl['avatar_url']}")

        print("\n=============================================")
        print("ALL UNIQUE EMAIL, PROFILE & GENDER TESTS PASSED 100%!")
        print("=============================================")
    finally:
        db_mod.supabase_client = orig_supabase
        _cleanup_test_artifacts(
            emails=[test_email],
            phones=[test_phone],
            child_names=["Kabir Sharma", "Meera Sharma"],
            verification_ids=[],
        )


def _cleanup_test_artifacts(emails, phones, child_names, verification_ids):
    data = load_data()
    removed_user_ids = {
        u.get("id")
        for u in data.get("users", [])
        if (u.get("email") or "").lower() in emails
        or (u.get("phone") or "") in phones
    }
    data["users"] = [
        u for u in data.get("users", [])
        if (u.get("email") or "").lower() not in emails
        and (u.get("phone") or "") not in phones
    ]
    data["children"] = [
        c for c in data.get("children", [])
        if c.get("full_name") not in child_names and c.get("parent_id") not in removed_user_ids
    ]
    otp_map = data.get("otp_verifications", {})
    for vid in verification_ids:
        otp_map.pop(vid, None)
    auth_sessions = data.get("auth_sessions", {})
    valid_user_ids = {str(u.get("id") or "") for u in data.get("users", [])}
    for k in list(auth_sessions.keys()):
        sid = str(auth_sessions[k].get("user_id") or "")
        if sid in removed_user_ids or (sid and sid not in valid_user_ids):
            auth_sessions.pop(k, None)
    if data.get("user", {}).get("email", "").lower() in emails or data.get("user", {}).get("phone", "") in phones:
        if data["users"]:
            first_u = data["users"][0]
            data["active_user_id"] = first_u.get("id")
            data["user"] = {k: v for k, v in first_u.items() if k not in ("password", "password_hash")}
    save_data(data)

    if supabase_client:
        try:
            for uid in removed_user_ids:
                if Database._is_valid_uuid(str(uid)):
                    supabase_client.table("children").delete().eq("parent_id", str(uid)).execute()
            for em in emails:
                supabase_client.table("profiles").delete().eq("email", em).execute()
            for ph in phones:
                supabase_client.table("profiles").delete().eq("phone", ph).execute()
            for vid in verification_ids:
                supabase_client.table("otp_verifications").delete().eq("id", vid).execute()
        except Exception as e:
            print(f"[NOTE] Cleanup notice: {e}")


def test_otp_email_and_phone_auth():
    ts = int(time.time() * 1000)
    otp_email = f"otp_user_{ts}@sldcare.org"
    otp_phone = f"+91987{ts % 10000000:07d}"
    verification_ids = []

    prev_allow_demo = os.environ.get("ALLOW_DEMO_OTP")
    prev_provider = os.environ.get("OTP_PROVIDER")
    orig_factory = db_mod._new_supabase_auth_client
    orig_supabase = db_mod.supabase_client
    orig_local_dispatch = db_mod._dispatch_local_otp
    db_mod.supabase_client = None

    try:
        # 6b. Verify missing SMS/Email provider does NOT return a dummy OTP by default
        os.environ["ALLOW_DEMO_OTP"] = "false"
        os.environ.pop("OTP_PROVIDER", None)
        db_mod._new_supabase_auth_client = lambda: None
        db_mod._dispatch_local_otp = lambda *a, **kw: None
        no_dummy_caught = False
        try:
            request_signup_otp(
                SignupOtpRequest(
                    name="Real Mode Guard",
                    contact_type="phone",
                    phone=otp_phone,
                    password="secret123",
                    role="Parent",
                )
            )
        except HTTPException as e:
            assert e.status_code == 400
            assert "twilio" in e.detail.lower() or "supabase" in e.detail.lower()
            no_dummy_caught = True
        assert no_dummy_caught, "Phone OTP must reject with setup guidance when SMS provider is disabled rather than returning a dummy OTP!"

        # Missing country code should be rejected with a clear prompt
        bad_prefix_caught = False
        try:
            request_signup_otp(
                SignupOtpRequest(
                    name="Bad Prefix User",
                    contact_type="phone",
                    phone="9876543210",
                    password="secret123",
                    role="Parent",
                )
            )
        except HTTPException as e:
            assert e.status_code == 400
            assert "country code" in e.detail.lower()
            bad_prefix_caught = True
        assert bad_prefix_caught, "Phone without country code + must be rejected"

        # Enable offline demo OTP explicitly ONLY for testing local OTP state machine
        os.environ["ALLOW_DEMO_OTP"] = "true"
        os.environ["OTP_PROVIDER"] = "demo"

        print("\n=== 7. VERIFY EMAIL SIGNUP -> OTP -> RESEND -> WRONG OTP REJECT -> VERIFY ===")
        req_email = request_signup_otp(
            SignupOtpRequest(
                name="OTP Email User",
                contact_type="email",
                email=otp_email,
                password="secret123",
                role="Parent",
            )
        )
        vid_email = req_email["verification_id"]
        verification_ids.append(vid_email)
        first_otp = req_email["dev_otp"]
        assert req_email["contact_type"] == "email"
        assert req_email["contact_value"] == otp_email
        assert first_otp and len(first_otp) == 6

        # Wrong OTP must fail with HTTP 400
        wrong_otp = "000000" if first_otp != "000000" else "999999"
        wrong_caught = False
        try:
            verify_signup_otp(SignupOtpVerify(verification_id=vid_email, otp=wrong_otp))
        except HTTPException as e:
            assert e.status_code == 400
            wrong_caught = True
        assert wrong_caught, "Wrong OTP should be rejected with HTTP 400"

        # Resend OTP generates new code and supersedes previous code
        resent = resend_signup_otp(SignupOtpResend(verification_id=vid_email))
        second_otp = resent["dev_otp"]
        assert resent["verification_id"] == vid_email
        assert second_otp and len(second_otp) == 6

        # Verify with latest OTP succeeds and creates user
        verified_email_res = verify_signup_otp(SignupOtpVerify(verification_id=vid_email, otp=second_otp))
        assert verified_email_res["user"]["email"] == otp_email
        assert verified_email_res["user"]["is_verified"] is True
        assert verified_email_res["user"]["verified_via"] == "email"
        assert "password_hash" not in verified_email_res["user"]

        # Re-using verified OTP must fail
        reuse_caught = False
        try:
            verify_signup_otp(SignupOtpVerify(verification_id=vid_email, otp=second_otp))
        except HTTPException as e:
            assert e.status_code == 400
            reuse_caught = True
        assert reuse_caught, "Reused OTP should be rejected"

        # Email sign in verifies password
        bad_pw_caught = False
        try:
            sign_in(UserLogin(identifier=otp_email, password="wrongpassword"))
        except HTTPException as e:
            assert e.status_code == 401
            bad_pw_caught = True
        assert bad_pw_caught, "Wrong password should return HTTP 401"

        ok_login = sign_in(UserLogin(identifier=otp_email, password="secret123"))
        assert ok_login["user"]["email"] == otp_email
        print(f"✓ Email OTP verification + resend + password sign-in verified: {otp_email}")

        print("\n=== 8. VERIFY PHONE NUMBER SIGNUP -> OTP -> VERIFY -> PHONE SIGN IN ===")
        spaced_phone = f"+91 987{str(ts % 10000000).zfill(7)}"
        req_phone = request_signup_otp(
            SignupOtpRequest(
                name="OTP Phone Teacher",
                contact_type="phone",
                phone=spaced_phone,
                password="phonepass123",
                role="Teacher",
            )
        )
        vid_phone = req_phone["verification_id"]
        verification_ids.append(vid_phone)
        assert req_phone["contact_type"] == "phone"
        assert req_phone["contact_value"] == otp_phone
        phone_otp = req_phone["dev_otp"]
        assert phone_otp and len(phone_otp) == 6

        verified_phone_res = verify_signup_otp(SignupOtpVerify(verification_id=vid_phone, otp=phone_otp))
        assert verified_phone_res["user"]["phone"] == otp_phone
        assert verified_phone_res["user"]["email"] == ""
        assert verified_phone_res["user"]["role"] == "Teacher"
        assert verified_phone_res["user"]["is_verified"] is True
        assert verified_phone_res["user"]["verified_via"] == "phone"

        # Duplicate phone signup rejected
        dup_phone_caught = False
        try:
            request_signup_otp(
                SignupOtpRequest(
                    name="Duplicate Phone User",
                    contact_type="phone",
                    phone=otp_phone,
                    password="anotherpass",
                    role="Parent",
                )
            )
        except HTTPException as e:
            assert e.status_code == 400
            dup_phone_caught = True
        assert dup_phone_caught, "Duplicate phone signup must be rejected"

        # Phone sign in with wrong password rejected
        bad_phone_pw = False
        try:
            sign_in(UserLogin(identifier=spaced_phone, password="wrong"))
        except HTTPException as e:
            assert e.status_code == 401
            bad_phone_pw = True
        assert bad_phone_pw, "Wrong phone password should fail"

        # Phone sign in with spaced phone format succeeds
        phone_login = sign_in(UserLogin(identifier=spaced_phone, password="phonepass123"))
        assert phone_login["user"]["phone"] == otp_phone
        assert phone_login["user"]["name"] == "OTP Phone Teacher"
        print(f"✓ Phone OTP signup + verification + phone sign-in verified: {otp_phone}")
    finally:
        db_mod._new_supabase_auth_client = orig_factory
        db_mod._dispatch_local_otp = orig_local_dispatch
        db_mod.supabase_client = orig_supabase
        if prev_allow_demo is None:
            os.environ.pop("ALLOW_DEMO_OTP", None)
        else:
            os.environ["ALLOW_DEMO_OTP"] = prev_allow_demo
        if prev_provider is None:
            os.environ.pop("OTP_PROVIDER", None)
        else:
            os.environ["OTP_PROVIDER"] = prev_provider
        _cleanup_test_artifacts(
            emails=[otp_email],
            phones=[otp_phone],
            child_names=[],
            verification_ids=verification_ids,
        )


def test_supabase_auth_otp_pipeline():
    import database as db_mod
    from types import SimpleNamespace

    ts = int(time.time() * 1000)
    supa_email = f"supa_auth_{ts}@sldcare.org"
    supa_phone = f"+91988{ts % 10000000:07d}"
    verification_ids = []
    calls = []

    class FakeAuth:
        def sign_up(self, payload):
            calls.append(("sign_up", payload))
            uid = "11111111-1111-4111-8111-111111111111" if "email" in payload else "22222222-2222-4222-8222-222222222222"
            return SimpleNamespace(
                user=SimpleNamespace(id=uid, identities=[{"id": "ident_1"}]),
                session=None,
            )

        def resend(self, payload):
            calls.append(("resend", payload))
            return SimpleNamespace(message_id="msg_1")

        def verify_otp(self, payload):
            calls.append(("verify_otp", payload))
            if payload.get("token") not in ("654321", "87654321"):
                raise Exception("Token has expired or is invalid")
            uid = "11111111-1111-4111-8111-111111111111" if "email" in payload else "22222222-2222-4222-8222-222222222222"
            return SimpleNamespace(
                user=SimpleNamespace(id=uid),
                session=SimpleNamespace(access_token="tok"),
            )

    orig_factory = db_mod._new_supabase_auth_client
    orig_supabase = db_mod.supabase_client
    prev_provider = os.environ.get("OTP_PROVIDER")
    try:
        db_mod.supabase_client = None
        os.environ["OTP_PROVIDER"] = "supabase"
        db_mod._new_supabase_auth_client = lambda: SimpleNamespace(auth=FakeAuth())

        print("\n=== 9. VERIFY SUPABASE AUTH OTP PIPELINE (6 & 8 DIGIT TOKENS, NO DUMMY OTP) ===")
        req_em = request_signup_otp(
            SignupOtpRequest(
                name="Supabase Email User",
                contact_type="email",
                email=supa_email,
                password="secret123",
                role="Parent",
            )
        )
        verification_ids.append(req_em["verification_id"])
        assert req_em["delivery_mode"] == "supabase_email"
        assert req_em["dev_otp"] is None

        res_em = resend_signup_otp(SignupOtpResend(verification_id=req_em["verification_id"]))
        assert res_em["delivery_mode"] == "supabase_email"
        assert res_em["dev_otp"] is None

        # Verify 8-digit Supabase Email token works seamlessly too
        ver_em = verify_signup_otp(SignupOtpVerify(verification_id=req_em["verification_id"], otp="87654321"))
        assert ver_em["user"]["email"] == supa_email
        assert ver_em["user"]["id"] == "11111111-1111-4111-8111-111111111111"

        req_ph = request_signup_otp(
            SignupOtpRequest(
                name="Supabase Phone User",
                contact_type="phone",
                phone=supa_phone,
                password="secret123",
                role="Teacher",
            )
        )
        verification_ids.append(req_ph["verification_id"])
        assert req_ph["delivery_mode"] == "supabase_sms"
        assert req_ph["dev_otp"] is None

        ver_ph = verify_signup_otp(SignupOtpVerify(verification_id=req_ph["verification_id"], otp="654321"))
        assert ver_ph["user"]["phone"] == supa_phone
        assert ver_ph["user"]["id"] == "22222222-2222-4222-8222-222222222222"
        assert len(calls) == 5
        print("✓ Supabase Auth email + phone sign_up / resend / verify_otp verified without dummy OTP!")
    finally:
        db_mod._new_supabase_auth_client = orig_factory
        db_mod.supabase_client = orig_supabase
        if prev_provider is None:
            os.environ.pop("OTP_PROVIDER", None)
        else:
            os.environ["OTP_PROVIDER"] = prev_provider
        _cleanup_test_artifacts(
            emails=[supa_email],
            phones=[supa_phone],
            child_names=[],
            verification_ids=verification_ids,
        )


def test_games_progress_and_history():
    ts = int(time.time() * 1000)
    uid = f"game_test_user_{ts}"
    orig_supabase = db_mod.supabase_client
    db_mod.supabase_client = None

    try:
        print("\n=== 10. VERIFY GAMES PROGRESS, PREVIOUS SCORES & PLAY HISTORY ===")
        empty_summary = get_games_summary(user_id=uid, child_id="")
        assert empty_summary["modules"]["dyslexia"]["total_items"] == 10
        assert empty_summary["modules"]["dysgraphia"]["total_items"] == 10
        assert empty_summary["modules"]["dyscalculia"]["total_items"] == 6
        assert empty_summary["modules"]["dyslexia"]["attempts_count"] == 0

        # Attempt 1 on Dyslexia Level 1 (60%)
        att1 = record_game_attempt(
            "dyslexia",
            GameAttemptCreate(
                user_id=uid,
                child_id="",
                module="dyslexia",
                level_or_game_id="1",
                game_title="Letter Grid Adventure",
                score=60,
                correct_count=3,
                total_questions=5,
                stars=0,
                earned_points=70,
                coins_earned=5,
            ),
        )
        assert att1["previous_score"] is None
        assert att1["score_lookup"]["1"]["last_score"] == 60
        assert att1["score_lookup"]["1"]["previous_score"] is None
        assert att1["score_lookup"]["1"]["best_score"] == 60
        assert att1["score_lookup"]["1"]["attempts_count"] == 1

        # Attempt 2 on Dyslexia Level 1 (90%) -> previous_score must be 60
        att2 = record_game_attempt(
            "dyslexia",
            GameAttemptCreate(
                user_id=uid,
                child_id="",
                module="dyslexia",
                level_or_game_id="1",
                game_title="Letter Grid Adventure",
                score=90,
                correct_count=9,
                total_questions=10,
                stars=3,
                medal="gold",
                earned_points=270,
                coins_earned=50,
            ),
        )
        assert att2["previous_score"] == 60
        assert att2["score_lookup"]["1"]["last_score"] == 90
        assert att2["score_lookup"]["1"]["previous_score"] == 60
        assert att2["score_lookup"]["1"]["best_score"] == 90
        assert att2["score_lookup"]["1"]["attempts_count"] == 2

        # Attempt 3 on Dyslexia Level 1 (80%) -> previous_score is 90, best stays 90
        att3 = record_game_attempt(
            "dyslexia",
            GameAttemptCreate(
                user_id=uid,
                child_id="",
                module="dyslexia",
                level_or_game_id="1",
                game_title="Letter Grid Adventure",
                score=80,
                correct_count=4,
                total_questions=5,
                stars=2,
                medal="silver",
                earned_points=140,
                coins_earned=35,
            ),
        )
        assert att3["previous_score"] == 90
        assert att3["score_lookup"]["1"]["last_score"] == 80
        assert att3["score_lookup"]["1"]["previous_score"] == 90
        assert att3["score_lookup"]["1"]["best_score"] == 90
        assert att3["score_lookup"]["1"]["attempts_count"] == 3

        # Attempt on Dyscalculia Quick Sums
        record_game_attempt(
            "dyscalculia",
            GameAttemptCreate(
                user_id=uid,
                child_id="",
                module="dyscalculia",
                level_or_game_id="quick-sums",
                game_title="Quick Sums",
                score=100,
                correct_count=5,
                total_questions=5,
                stars=3,
                medal="gold",
                difficulty="medium",
                avg_seconds=1.8,
                earned_points=190,
                coins_earned=50,
            ),
        )

        # Verify history & summary
        hist = get_game_history("dyslexia", user_id=uid, child_id="")
        assert [h["score"] for h in hist] == [80, 90, 60]

        prog = get_game_progress("dyslexia", user_id=uid, child_id="")
        assert prog["score_lookup"]["1"]["last_score"] == 80
        assert prog["score_lookup"]["1"]["previous_score"] == 90

        summary = get_games_summary(user_id=uid, child_id="")
        assert summary["modules"]["dyslexia"]["last_score"] == 80
        assert summary["modules"]["dyslexia"]["attempts_count"] == 3
        assert summary["modules"]["dyscalculia"]["last_score"] == 100
        assert len(summary["recent_attempts"]) == 4

        # Reset Dyslexia only; Dyscalculia remains intact
        reset_game_progress("dyslexia", user_id=uid, child_id="")
        after_reset = get_games_summary(user_id=uid, child_id="")
        assert after_reset["modules"]["dyslexia"]["attempts_count"] == 0
        assert after_reset["modules"]["dyscalculia"]["attempts_count"] == 1

        # Invalid module validation
        bad_mod = False
        try:
            get_game_progress("unknown", user_id=uid)
        except HTTPException as e:
            assert e.status_code == 400
            bad_mod = True
        assert bad_mod
        print("✓ Games progress, previous scores, history, summary, and reset verified!")
    finally:
        reset_game_progress("dyslexia", user_id=uid, child_id="")
        reset_game_progress("dysgraphia", user_id=uid, child_id="")
        reset_game_progress("dyscalculia", user_id=uid, child_id="")
        db_mod.supabase_client = orig_supabase


def test_persistent_non_expiring_login_session():
    ts = int(time.time() * 1000)
    uname = f"PersistentUser_{ts}"
    uemail = f"persist_{ts}@bodhsetu.org"
    orig_supabase = db_mod.supabase_client
    db_mod.supabase_client = None

    try:
        print("\n=== 11. VERIFY PERSISTENT NON-EXPIRING TOKEN AUTH & MANUAL LOGOUT ===")
        signup_res = sign_up(
            UserCreate(name=uname, email=uemail, password="mypassword123", role="Parent")
        )
        assert signup_res["token"].startswith("bs1.")

        # Authenticate using email OR username + password
        login_email = sign_in(UserLogin(identifier=uemail, password="mypassword123"))
        token = login_email["token"]
        assert token.startswith("bs1.")

        login_username = sign_in(UserLogin(identifier=uname.lower(), password="mypassword123"))
        assert login_username["user"]["email"] == uemail
        token2 = login_username["token"]

        # Valid token restores session cleanly
        sess = verify_session(authorization=f"Bearer {token}")
        assert sess["authenticated"] is True
        assert sess["user"]["email"] == uemail

        # Backdate token creation to 2020-01-01 to prove zero expiry window
        data = load_data()
        th = db_mod.Database._hash_session_token(token)
        data["auth_sessions"][th]["created_at"] = "2020-01-01T00:00:00+00:00"
        save_data(data)
        sess_old = verify_session(authorization=f"Bearer {token}")
        assert sess_old["authenticated"] is True
        assert sess_old["user"]["name"] == uname

        # Tampered token must fail with HTTP 401
        bad_caught = False
        try:
            verify_session(authorization=f"Bearer {token}tamper")
        except HTTPException as e:
            assert e.status_code == 401
            bad_caught = True
        assert bad_caught

        # Manual logout revokes ONLY that logged-out token
        logout_res = logout_session(authorization=f"Bearer {token}")
        assert logout_res["logged_out"] is True

        revoked_caught = False
        try:
            verify_session(authorization=f"Bearer {token}")
        except HTTPException as e:
            assert e.status_code == 401
            revoked_caught = True
        assert revoked_caught, "Logged-out token must be rejected with HTTP 401"

        # Separate non-logged-out device token stays valid
        assert verify_session(authorization=f"Bearer {token2}")["authenticated"] is True
        logout_session(authorization=f"Bearer {token2}")
        print("✓ Persistent non-expiring login, username auth, and manual logout revocation verified!")
    finally:
        db_mod.supabase_client = orig_supabase
        data = load_data()
        sessions = data.get("auth_sessions", {})
        for k in list(sessions.keys()):
            if sessions[k].get("user_id") and any(
                u.get("id") == sessions[k]["user_id"] and u.get("email") == uemail
                for u in data.get("users", [])
            ):
                sessions.pop(k, None)
        save_data(data)
        _cleanup_test_artifacts(emails=[uemail], phones=[], child_names=[], verification_ids=[])


def test_blocked_smtp_falls_back_cleanly():
    import smtplib
    from types import SimpleNamespace
    ts = int(time.time() * 1000)
    fallback_email = f"smtp_blocked_{ts}@bodhsetu.org"
    orig_supabase = db_mod.supabase_client
    orig_factory = db_mod._new_supabase_auth_client
    orig_smtp = smtplib.SMTP
    orig_host = os.environ.get("SMTP_HOST")
    orig_user = os.environ.get("SMTP_USER")
    orig_pass = os.environ.get("SMTP_PASS")
    orig_provider = os.environ.get("OTP_PROVIDER")
    orig_webhook = os.environ.get("EMAIL_WEBHOOK_URL")
    orig_brevo = os.environ.get("BREVO_API_KEY")
    orig_resend = os.environ.get("RESEND_API_KEY")
    verification_ids = []

    class BlockedSMTP:
        def __init__(self, *a, **kw):
            raise TimeoutError("Simulated Render blocked port 587")

    class FakeAuth:
        def sign_up(self, payload):
            return SimpleNamespace(user=SimpleNamespace(id="33333333-3333-4333-8333-333333333333", identities=[{"id": "1"}]), session=None)

    try:
        db_mod.supabase_client = None
        os.environ["SMTP_HOST"] = "smtp.gmail.com"
        os.environ["SMTP_USER"] = "sender@gmail.com"
        os.environ["SMTP_PASS"] = "dummy-app-pass"
        for k in ("OTP_PROVIDER", "EMAIL_WEBHOOK_URL", "BREVO_API_KEY", "RESEND_API_KEY"):
            os.environ.pop(k, None)
        smtplib.SMTP = BlockedSMTP
        db_mod._new_supabase_auth_client = lambda: SimpleNamespace(auth=FakeAuth())

        print("\n=== 12. VERIFY BLOCKED SMTP FALLS BACK CLEANLY WITHOUT 500 ERROR ===")
        res = request_signup_otp(
            SignupOtpRequest(
                name="Render Fallback User",
                contact_type="email",
                email=fallback_email,
                password="secret123",
                role="Parent",
            )
        )
        verification_ids.append(res["verification_id"])
        assert res["delivery_mode"] == "supabase_email"
        assert res["dev_otp"] is None
        print("✓ Blocked SMTP gracefully fell back to HTTPS Supabase Auth without 500 error!")
    finally:
        smtplib.SMTP = orig_smtp
        db_mod._new_supabase_auth_client = orig_factory
        db_mod.supabase_client = orig_supabase
        for k, v in [
            ("SMTP_HOST", orig_host),
            ("SMTP_USER", orig_user),
            ("SMTP_PASS", orig_pass),
            ("OTP_PROVIDER", orig_provider),
            ("EMAIL_WEBHOOK_URL", orig_webhook),
            ("BREVO_API_KEY", orig_brevo),
            ("RESEND_API_KEY", orig_resend),
        ]:
            if v is None:
                os.environ.pop(k, None)
            else:
                os.environ[k] = v
        _cleanup_test_artifacts(emails=[fallback_email], phones=[], child_names=[], verification_ids=verification_ids)


def test_email_otp_deliverability_and_webhook():
    import json
    import smtplib
    import urllib.request
    from types import SimpleNamespace
    ts = int(time.time() * 1000)
    webhook_email = f"webhook_{ts}@bodhsetu.org"
    orig_supabase = db_mod.supabase_client
    orig_smtp = smtplib.SMTP
    orig_urlopen = urllib.request.urlopen
    orig_env = {
        k: os.environ.get(k)
        for k in ("EMAIL_WEBHOOK_URL", "EMAIL_WEBHOOK_SECRET", "OTP_PROVIDER", "SMTP_HOST", "SMTP_USER", "SMTP_PASS", "SMTP_FROM", "SMTP_REPLY_TO")
    }
    captured_smtp = []
    captured_webhook = []
    verification_ids = []

    class CaptureSMTP:
        def __init__(self, host, port, timeout=6):
            self.host = host
            self.port = port

        def __enter__(self):
            return self

        def __exit__(self, exc_type, exc, tb):
            return False

        def starttls(self):
            pass

        def login(self, user, pwd):
            pass

        def send_message(self, msg):
            captured_smtp.append(msg)

    class FakeResp:
        def __init__(self, payload: bytes):
            self._payload = payload

        def __enter__(self):
            return self

        def __exit__(self, exc_type, exc, tb):
            return False

        def read(self):
            return self._payload

    def fake_urlopen(req, timeout=15):
        captured_webhook.append({
            "url": req.full_url,
            "data": json.loads(req.data.decode("utf-8")),
        })
        return FakeResp(b'{"ok":true}')

    try:
        db_mod.supabase_client = None
        smtplib.SMTP = CaptureSMTP
        os.environ["SMTP_HOST"] = "smtp.gmail.com"
        os.environ["SMTP_USER"] = "sender@gmail.com"
        os.environ["SMTP_PASS"] = "dummy-pass"
        os.environ["SMTP_FROM"] = "BodhSetu Team <sender@gmail.com>"
        os.environ["SMTP_REPLY_TO"] = "support@gmail.com"

        print("\n=== 13. VERIFY EMAIL OTP HEADERS, HTML HYGIENE & HTTPS WEBHOOK ===")
        sent = db_mod._dispatch_email_smtp("parent@example.com", "482910", "Aarav <Parent>")
        assert sent is True
        assert len(captured_smtp) == 1
        msg = captured_smtp[0]
        assert msg["Reply-To"] == "support@gmail.com"
        assert msg["Date"]
        assert "@gmail.com>" in msg["Message-ID"]
        assert msg["X-Entity-Ref-ID"]
        html_part = msg.get_body(preferencelist=("html",)).get_content()
        assert "<!DOCTYPE html>" in html_part
        assert "Aarav &lt;Parent&gt;" in html_part
        assert "482910" in html_part
        assert "BodhSetu" in html_part

        urllib.request.urlopen = fake_urlopen
        os.environ["EMAIL_WEBHOOK_URL"] = "https://script.google.com/macros/s/fake-id/exec"
        os.environ["EMAIL_WEBHOOK_SECRET"] = "top-secret-key"
        os.environ.pop("OTP_PROVIDER", None)

        res = request_signup_otp(
            SignupOtpRequest(
                name="Webhook Parent",
                contact_type="email",
                email=webhook_email,
                password="password123",
                role="Parent",
            )
        )
        verification_ids.append(res["verification_id"])
        assert res["delivery_mode"] == "email"
        assert res["dev_otp"] is None
        assert len(captured_webhook) == 1
        wh_data = captured_webhook[0]["data"]
        assert wh_data["to"] == webhook_email
        assert wh_data["secret"] == "top-secret-key"
        assert len(wh_data["otp"]) == 6 and wh_data["otp"].isdigit()
        assert "<!DOCTYPE html>" in wh_data["html"]

        verified = verify_signup_otp(SignupOtpVerify(verification_id=res["verification_id"], otp=wh_data["otp"]))
        assert verified["user"]["email"] == webhook_email
        assert verified["user"]["is_verified"] is True
        print("✓ RFC email headers, XSS-safe transactional HTML, and HTTPS webhook OTP verified!")
    finally:
        smtplib.SMTP = orig_smtp
        urllib.request.urlopen = orig_urlopen
        db_mod.supabase_client = orig_supabase
        for k, v in orig_env.items():
            if v is None:
                os.environ.pop(k, None)
            else:
                os.environ[k] = v
        _cleanup_test_artifacts(emails=[webhook_email], phones=[], child_names=[], verification_ids=verification_ids)


def test_twilio_verify_and_messaging_sid():
    import json
    import urllib.parse
    import urllib.request
    ts = int(time.time() * 1000)
    verify_phone = f"+91977{ts % 10000000:07d}"
    msg_phone = f"+91966{ts % 10000000:07d}"
    orig_supabase = db_mod.supabase_client
    orig_urlopen = urllib.request.urlopen
    orig_env = {
        k: os.environ.get(k)
        for k in (
            "TWILIO_ACCOUNT_SID",
            "TWILIO_AUTH_TOKEN",
            "TWILIO_VERIFY_SERVICE_SID",
            "TWILIO_VERIFY_CHANNEL",
            "TWILIO_MESSAGING_SERVICE_SID",
            "TWILIO_FROM_NUMBER",
            "OTP_PROVIDER",
        )
    }
    twilio_calls = []
    verification_ids = []

    class FakeResp:
        def __init__(self, payload: dict):
            self._payload = json.dumps(payload).encode("utf-8")

        def __enter__(self):
            return self

        def __exit__(self, exc_type, exc, tb):
            return False

        def read(self):
            return self._payload

    def fake_urlopen(req, timeout=15):
        parsed = urllib.parse.parse_qs(req.data.decode("utf-8"))
        twilio_calls.append({"url": req.full_url, "params": {k: v[0] for k, v in parsed.items()}})
        if req.full_url.endswith("/VerificationCheck"):
            code = parsed.get("Code", [""])[0]
            return FakeResp({"status": "approved" if code == "112233" else "pending"})
        return FakeResp({"sid": "SM_FAKE_123", "status": "pending"})

    try:
        db_mod.supabase_client = None
        urllib.request.urlopen = fake_urlopen
        os.environ["TWILIO_ACCOUNT_SID"] = "AC_TEST_123"
        os.environ["TWILIO_AUTH_TOKEN"] = "auth_test_123"
        os.environ["TWILIO_VERIFY_SERVICE_SID"] = "VA_TEST_123"
        os.environ["TWILIO_VERIFY_CHANNEL"] = "sms"
        os.environ.pop("OTP_PROVIDER", None)

        print("\n=== 14. VERIFY TWILIO VERIFY + MESSAGING SERVICE SID SUPPORT ===")
        req1 = request_signup_otp(
            SignupOtpRequest(
                name="Twilio Verify User",
                contact_type="phone",
                phone=verify_phone,
                password="password123",
                role="Parent",
            )
        )
        verification_ids.append(req1["verification_id"])
        assert req1["delivery_mode"] == "sms"
        assert req1["dev_otp"] is None
        assert twilio_calls[-1]["url"].endswith("/Services/VA_TEST_123/Verifications")

        res1 = resend_signup_otp(SignupOtpResend(verification_id=req1["verification_id"]))
        assert res1["delivery_mode"] == "sms"
        assert len(twilio_calls) == 2

        try:
            verify_signup_otp(SignupOtpVerify(verification_id=req1["verification_id"], otp="000000"))
            raise AssertionError("Wrong Twilio Verify code should have failed")
        except HTTPException as exc:
            assert exc.status_code == 400

        ver1 = verify_signup_otp(SignupOtpVerify(verification_id=req1["verification_id"], otp="112233"))
        assert ver1["user"]["phone"] == verify_phone
        assert ver1["user"]["is_verified"] is True

        # Also test MessagingServiceSid fallback when Verify SID is unset
        os.environ.pop("TWILIO_VERIFY_SERVICE_SID", None)
        os.environ.pop("TWILIO_FROM_NUMBER", None)
        os.environ["TWILIO_MESSAGING_SERVICE_SID"] = "MG_TEST_999"
        req2 = request_signup_otp(
            SignupOtpRequest(
                name="Messaging SID User",
                contact_type="phone",
                phone=msg_phone,
                password="password123",
                role="Parent",
            )
        )
        verification_ids.append(req2["verification_id"])
        assert twilio_calls[-1]["url"].endswith("/Accounts/AC_TEST_123/Messages.json")
        assert twilio_calls[-1]["params"]["MessagingServiceSid"] == "MG_TEST_999"
        diag_sms = db_mod.Database.get_otp_diagnostics()
        assert diag_sms["sms_provider"] == "twilio_sms"
        assert diag_sms["sms_missing_vars"] == []

        # Partial Twilio env (e.g. Verify SID without SID/Token) must raise clear error instead of silent fallback
        os.environ.pop("TWILIO_ACCOUNT_SID", None)
        os.environ.pop("TWILIO_AUTH_TOKEN", None)
        os.environ.pop("TWILIO_MESSAGING_SERVICE_SID", None)
        os.environ["TWILIO_VERIFY_SERVICE_SID"] = "VA_ONLY_123"
        diag_partial = db_mod.Database.get_otp_diagnostics()
        assert "TWILIO_ACCOUNT_SID" in diag_partial["sms_missing_vars"]
        assert "TWILIO_AUTH_TOKEN" in diag_partial["sms_missing_vars"]
        try:
            request_signup_otp(
                SignupOtpRequest(
                    name="Partial Twilio User",
                    contact_type="phone",
                    phone=f"+91955{ts % 10000000:07d}",
                    password="password123",
                    role="Parent",
                )
            )
            raise AssertionError("Partial Twilio config should fail loudly")
        except HTTPException as exc:
            assert exc.status_code == 400
            assert "TWILIO_ACCOUNT_SID" in str(exc.detail)
        print("✓ Twilio Verify send/resend/check, MessagingServiceSid, and partial-config diagnostics verified!")
    finally:
        urllib.request.urlopen = orig_urlopen
        db_mod.supabase_client = orig_supabase
        for k, v in orig_env.items():
            if v is None:
                os.environ.pop(k, None)
            else:
                os.environ[k] = v
        _cleanup_test_artifacts(emails=[], phones=[verify_phone, msg_phone], child_names=[], verification_ids=verification_ids)


if __name__ == "__main__":
    test_full_flow()
    test_otp_email_and_phone_auth()
    test_supabase_auth_otp_pipeline()
    test_games_progress_and_history()
    test_persistent_non_expiring_login_session()
    test_blocked_smtp_falls_back_cleanly()
    test_email_otp_deliverability_and_webhook()
    test_twilio_verify_and_messaging_sid()
