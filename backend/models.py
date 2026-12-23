from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from datetime import datetime

class UserBase(BaseModel):
    name: str
    email: Optional[str] = ""
    role: str = "Parent"
    avatar_url: Optional[str] = ""
    phone: Optional[str] = ""
    bio: Optional[str] = ""
    is_verified: Optional[bool] = False
    verified_via: Optional[str] = "email"

class UserLogin(BaseModel):
    email: Optional[str] = None
    phone: Optional[str] = None
    identifier: Optional[str] = None
    password: Optional[str] = None

class UserCreate(BaseModel):
    name: str
    email: Optional[str] = ""
    password: Optional[str] = "password"
    role: str = "Parent"
    avatar_url: Optional[str] = ""
    phone: Optional[str] = ""
    bio: Optional[str] = ""

class SignupOtpRequest(BaseModel):
    name: str
    contact_type: str = "email"
    email: Optional[str] = ""
    phone: Optional[str] = ""
    password: str
    role: str = "Parent"
    avatar_url: Optional[str] = ""
    bio: Optional[str] = ""

class SignupOtpResend(BaseModel):
    verification_id: str

class SignupOtpVerify(BaseModel):
    verification_id: str
    otp: str

class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    role: Optional[str] = None
    avatar_url: Optional[str] = None
    phone: Optional[str] = None
    bio: Optional[str] = None

class User(UserBase):
    id: str
    created_at: str = Field(default_factory=lambda: datetime.now().isoformat())

class ChildBase(BaseModel):
    full_name: str
    dob: str
    class_grade: str
    gender: Optional[str] = "Boy"
    school_name: Optional[str] = ""
    preferred_language: Optional[str] = "English, Hindi"
    about: Optional[str] = ""
    avatar_url: Optional[str] = None

class ChildCreate(ChildBase):
    pass

class ChildUpdate(BaseModel):
    full_name: Optional[str] = None
    dob: Optional[str] = None
    class_grade: Optional[str] = None
    gender: Optional[str] = None
    school_name: Optional[str] = None
    preferred_language: Optional[str] = None
    about: Optional[str] = None
    avatar_url: Optional[str] = None

class Child(ChildBase):
    id: str
    age: int = 8
    created_at: str = Field(default_factory=lambda: datetime.now().isoformat())

class ProgressPoint(BaseModel):
    date: str
    dyslexia: Optional[int] = None
    dysgraphia: Optional[int] = None
    dyscalculia: Optional[int] = None

class ScreeningReport(BaseModel):
    id: str
    child_id: str
    child_name: str
    test_type: str = "All-in-One Test"
    test_date: str = ""
    dyslexia_score: Optional[int] = None
    dysgraphia_score: Optional[int] = None
    dyscalculia_score: Optional[int] = None
    progress_history: List[ProgressPoint] = Field(default_factory=list)
    summary: str = ""

class ScreeningQuestion(BaseModel):
    id: str
    category: str
    question: str
    instruction: Optional[str] = None
    options: List[str]
    correct_option: int

class TestSubmission(BaseModel):
    child_id: str
    test_type: str
    answers: Dict[str, Any] = Field(default_factory=dict)
    details: Optional[Dict[str, Any]] = None
    strengths: Optional[str] = ""
    parent_consent: bool = True

class ServiceItem(BaseModel):
    id: str
    name: str
    description: str
    icon_name: str
    bg_color: str
    full_description: str
    benefits: List[str]

class ExerciseGame(BaseModel):
    id: str
    category: str
    title: str
    description: str
    badge: str
    icon_name: str
    color: str

class GameAttemptCreate(BaseModel):
    user_id: Optional[str] = ""
    child_id: Optional[str] = ""
    module: str
    level_or_game_id: str
    game_title: Optional[str] = ""
    score: int
    correct_count: int = 0
    total_questions: int = 0
    stars: int = 0
    medal: Optional[str] = None
    difficulty: Optional[str] = "easy"
    avg_seconds: Optional[float] = None
    earned_points: int = 0
    coins_earned: int = 0
    progress_data: Optional[Dict[str, Any]] = None

class GameProgressSave(BaseModel):
    user_id: Optional[str] = ""
    child_id: Optional[str] = ""
    module: str
    progress_data: Dict[str, Any] = Field(default_factory=dict)
