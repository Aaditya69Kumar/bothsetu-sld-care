from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict, Any, Optional
import os

from models import (
    User, UserLogin, UserCreate, UserUpdate,
    SignupOtpRequest, SignupOtpResend, SignupOtpVerify,
    Child, ChildCreate, ChildUpdate,
    ScreeningReport, TestSubmission,
    ServiceItem, ExerciseGame,
    GameAttemptCreate, GameProgressSave,
)
from database import Database

app = FastAPI(
    title="SLD Care API",
    description="Backend API for SLD Care - Neurodiversity & Learning Support Platform",
    version="1.0.0"
)

# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"message": "Welcome to SLD Care API", "status": "active"}

@app.get("/health")
def health_check():
    return {"status": "ok", "otp": Database.get_otp_diagnostics()}

# --- AUTH ENDPOINTS ---
@app.get("/api/auth/me")
def get_current_user(authorization: Optional[str] = Header(default=None)):
    token = Database._extract_bearer_token(authorization)
    if token:
        user = Database.get_user_by_token(token)
        if not user:
            raise HTTPException(status_code=401, detail="Session logged out or invalid. Please sign in.")
        return user
    return Database.get_user()

@app.get("/api/auth/session")
def verify_session(authorization: Optional[str] = Header(default=None)):
    token = Database._extract_bearer_token(authorization)
    if not token:
        raise HTTPException(status_code=401, detail="No session token provided.")
    user = Database.get_user_by_token(token)
    if not user:
        raise HTTPException(status_code=401, detail="Session logged out or invalid. Please sign in.")
    return {"authenticated": True, "user": user}

@app.post("/api/auth/logout")
def logout_session(authorization: Optional[str] = Header(default=None)):
    token = Database._extract_bearer_token(authorization)
    Database.revoke_auth_token(token)
    return {"status": "success", "logged_out": True}

@app.post("/api/auth/signin")
def sign_in(payload: UserLogin):
    identifier = payload.identifier or payload.email or payload.phone or ""
    password = payload.password if payload.password is not None else ""
    user = Database.sign_in(identifier, password, phone=payload.phone)
    if not user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email/username/phone or password. Please check your credentials or create an account."
        )
    token = Database.issue_auth_token(user["id"])
    return {"token": token, "user": user}

@app.post("/api/auth/signup")
def sign_up(payload: UserCreate):
    try:
        new_user = Database.sign_up(payload.model_dump())
        token = Database.issue_auth_token(new_user["id"])
        return {"token": token, "user": new_user}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Could not create account: {e}")

@app.post("/api/auth/signup/request-otp")
def request_signup_otp(payload: SignupOtpRequest):
    try:
        return Database.request_signup_otp(payload.model_dump())
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Could not send OTP: {e}")

@app.post("/api/auth/signup/resend-otp")
def resend_signup_otp(payload: SignupOtpResend):
    try:
        return Database.resend_signup_otp(payload.verification_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Could not resend OTP: {e}")

@app.post("/api/auth/signup/verify-otp")
def verify_signup_otp(payload: SignupOtpVerify):
    try:
        new_user = Database.verify_signup_otp(payload.verification_id, payload.otp)
        token = Database.issue_auth_token(new_user["id"])
        return {"token": token, "user": new_user}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"OTP verification failed: {e}")

@app.put("/api/auth/profile")
def update_profile(payload: UserUpdate, authorization: Optional[str] = Header(default=None)):
    token = Database._extract_bearer_token(authorization)
    token_uid: Optional[str] = None
    if token:
        token_user = Database.get_user_by_token(token)
        if not token_user:
            raise HTTPException(status_code=401, detail="Session logged out or invalid.")
        token_uid = token_user.get("id")
    try:
        updated = Database.update_user(payload.model_dump(exclude_unset=True), target_user_id=token_uid)
        return updated
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/auth/avatar")
def upload_avatar(payload: Dict[str, str], authorization: Optional[str] = Header(default=None)):
    token = Database._extract_bearer_token(authorization)
    token_uid: Optional[str] = None
    if token:
        token_user = Database.get_user_by_token(token)
        if not token_user:
            raise HTTPException(status_code=401, detail="Session logged out or invalid.")
        token_uid = token_user.get("id")
    avatar_url = payload.get("avatar_url", "")
    updated = Database.update_user({"avatar_url": avatar_url}, target_user_id=token_uid)
    return {"status": "success", "avatar_url": updated.get("avatar_url", "")}

# --- CHILDREN ENDPOINTS ---
@app.get("/api/guest/demo")
def get_guest_demo_data():
    return {
        "children": Database.get_demo_children(),
        "screenings": Database.get_demo_screenings()
    }

@app.get("/api/children", response_model=List[Dict[str, Any]])
def list_children(authorization: Optional[str] = Header(default=None)):
    token = Database._extract_bearer_token(authorization)
    if token:
        token_user = Database.get_user_by_token(token)
        if not token_user:
            raise HTTPException(status_code=401, detail="Session logged out or invalid.")
        return Database.list_children(parent_id=token_user.get("id"))
    return Database.list_children()

@app.get("/api/children/{child_id}")
def get_child(child_id: str):
    child = Database.get_child(child_id)
    if not child:
        raise HTTPException(status_code=404, detail="Child not found")
    return child

@app.post("/api/children")
def create_child(payload: ChildCreate, authorization: Optional[str] = Header(default=None)):
    token = Database._extract_bearer_token(authorization)
    token_uid: Optional[str] = None
    if token:
        token_user = Database.get_user_by_token(token)
        if not token_user:
            raise HTTPException(status_code=401, detail="Session logged out or invalid.")
        token_uid = token_user.get("id")
    return Database.create_child(payload.model_dump(), parent_id=token_uid)

@app.put("/api/children/{child_id}")
def update_child(child_id: str, payload: ChildUpdate):
    updated = Database.update_child(child_id, payload.model_dump(exclude_unset=True))
    if not updated:
        raise HTTPException(status_code=404, detail="Child not found")
    return updated

@app.delete("/api/children/{child_id}")
def delete_child(child_id: str):
    success = Database.delete_child(child_id)
    if not success:
        raise HTTPException(status_code=404, detail="Child not found")
    return {"status": "success", "message": "Child profile deleted"}

from screening_kit import SCREENING_QUESTIONS, AREA_META, SCREENING_NOTICE, VISION_HEARING_STEP

# --- SCREENINGS ENDPOINTS ---
@app.get("/api/screenings/types")
def get_screening_types():
    return Database.get_screening_types()

@app.get("/api/screenings/questions")
def get_screening_questions():
    return {
        "areas": AREA_META,
        "questions": SCREENING_QUESTIONS,
        "notice": SCREENING_NOTICE,
        "vision_hearing_step": VISION_HEARING_STEP,
    }

@app.get("/api/screenings/report/{child_id}")
def get_screening_report(child_id: str):
    return Database.get_screening_report(child_id)

@app.get("/api/screenings/history/{child_id}")
def get_screening_history(child_id: str):
    return Database.get_screening_history(child_id)

@app.post("/api/screenings/submit")
def submit_screening(payload: TestSubmission):
    try:
        report = Database.add_screening_result(
            child_id=payload.child_id,
            test_type=payload.test_type,
            answers=payload.answers,
            details=payload.details,
            strengths=payload.strengths or "",
            parent_consent=payload.parent_consent,
        )
        return report
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.delete("/api/screenings/attempt/{attempt_id}")
def delete_screening_attempt(attempt_id: str):
    deleted = Database.delete_screening_attempt(attempt_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Screening result not found")
    return {"status": "success", "message": "Screening result deleted"}

@app.delete("/api/screenings/child/{child_id}")
def delete_child_screenings(child_id: str):
    removed_count = Database.delete_child_screenings(child_id)
    return {"status": "success", "deleted_count": removed_count}

# --- EXERCISES & GAMES ENDPOINTS ---
@app.get("/api/exercises/categories")
def get_exercise_categories():
    return Database.get_exercise_games()

@app.get("/api/games/summary")
def get_games_summary(user_id: Optional[str] = None, child_id: Optional[str] = None):
    return Database.get_games_summary(user_id=user_id, child_id=child_id)

@app.get("/api/games/{module}/progress")
def get_game_progress(module: str, user_id: Optional[str] = None, child_id: Optional[str] = None):
    try:
        return Database.get_game_progress(module, user_id=user_id, child_id=child_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.put("/api/games/{module}/progress")
def save_game_progress(module: str, payload: GameProgressSave):
    try:
        return Database.save_game_progress(
            module,
            payload.progress_data,
            user_id=payload.user_id,
            child_id=payload.child_id,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/games/{module}/attempt")
def record_game_attempt(module: str, payload: GameAttemptCreate):
    try:
        data = payload.model_dump()
        data["module"] = module
        return Database.record_game_attempt(data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/api/games/{module}/history")
def get_game_history(
    module: str,
    user_id: Optional[str] = None,
    child_id: Optional[str] = None,
    level_or_game_id: Optional[str] = None,
    limit: int = 30,
):
    try:
        return Database.get_game_history(
            module,
            user_id=user_id,
            child_id=child_id,
            level_or_game_id=level_or_game_id,
            limit=limit,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.delete("/api/games/{module}/progress")
def reset_game_progress(module: str, user_id: Optional[str] = None, child_id: Optional[str] = None):
    try:
        Database.reset_game_progress(module, user_id=user_id, child_id=child_id)
        return {"status": "success", "module": module}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/api/exercises/{category}/tasks")
def get_exercise_tasks(category: str):
    tasks_db = {
        "dyslexia": [
            {
                "id": "dys_1",
                "title": "Rhyme & Match",
                "prompt": "Find the word that rhymes with 'CAT':",
                "options": ["BAT", "DOG", "SUN", "PIN"],
                "correct": "BAT",
                "tip": "Listen to the ending sound -at!"
            },
            {
                "id": "dys_2",
                "title": "Letter Sound Adventure",
                "prompt": "Which letter makes the sound /b/ as in 'Ball'?",
                "options": ["b", "d", "p", "q"],
                "correct": "b",
                "tip": "Remember: 'b' has a belly in front!"
            },
            {
                "id": "dys_3",
                "title": "Sight Word Quest",
                "prompt": "Spot the correctly spelled word:",
                "options": ["FRIEND", "FREIND", "FREND", "FRAIND"],
                "correct": "FRIEND",
                "tip": "A friend until the end ('i' before 'e')!"
            }
        ],
        "dysgraphia": [
            {
                "id": "gra_1",
                "title": "Letter Stroke Sequence",
                "prompt": "How do we write the letter 'T'?",
                "options": ["Top bar first, then stem down", "Stem down first, then cross at top", "Bottom to top", "Loop around"],
                "correct": "Stem down first, then cross at top",
                "tip": "Start at top sky line, pull down straight, then cross!"
            },
            {
                "id": "gra_2",
                "title": "Spacing Detective",
                "prompt": "Which sentence has clear finger spacing between words?",
                "options": ["Thecat satonthe mat.", "The cat sat on the mat.", "The   cat    sat onthemat.", "Thec  atsaton  themat."],
                "correct": "The cat sat on the mat.",
                "tip": "Leave one finger space between every word!"
            },
            {
                "id": "gra_3",
                "title": "Pencil Grip Master",
                "prompt": "Which grip is best for steady, relaxed handwriting?",
                "options": ["Tripod grip (thumb + index + middle)", "Full fist wrap", "Thumb tucked inside", "Two fingers on top"],
                "correct": "Tripod grip (thumb + index + middle)",
                "tip": "Pinch with thumb & pointer, rest softly on middle finger!"
            }
        ],
        "dyscalculia": [
            {
                "id": "cal_1",
                "title": "Number Line Jump",
                "prompt": "What number is 3 jumps ahead of 5?",
                "options": ["7", "8", "9", "6"],
                "correct": "8",
                "tip": "Count forward: 6, 7, 8!"
            },
            {
                "id": "cal_2",
                "title": "Visual Dot Array",
                "prompt": "Count the group: 5 dots + 4 dots =",
                "options": ["9", "8", "10", "7"],
                "correct": "9",
                "tip": "5 in your head, count on 4 more: 6, 7, 8, 9!"
            },
            {
                "id": "cal_3",
                "title": "Bigger or Smaller?",
                "prompt": "Which number is greater: 42 or 24?",
                "options": ["42", "24", "They are equal"],
                "correct": "42",
                "tip": "Check the tens place first: 4 tens is greater than 2 tens!"
            }
        ]
    }
    return tasks_db.get(category.lower(), tasks_db["dyslexia"])

# --- SERVICES ENDPOINTS ---
@app.get("/api/services")
def list_services():
    return Database.get_services()

# --- MORE & PROFILE ENDPOINTS ---
@app.get("/api/more/profile")
def get_profile():
    return Database.get_user()

@app.post("/api/more/contact")
def submit_contact(payload: Dict[str, Any]):
    return {"status": "success", "message": "Thank you! Our care specialist will reach out within 24 hours."}

@app.post("/api/more/donate")
def process_donation(payload: Dict[str, Any]):
    return {"status": "success", "message": "Thank you for empowering children with learning support!"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
