from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class JobIn(BaseModel):
    url: Optional[str] = None
    title: str
    company: str
    location: Optional[str] = None
    salary: Optional[str] = None
    description: Optional[str] = None
    skills: list[str] = []
    stage: str = "saved"
    notes: Optional[str] = None

class JobOut(JobIn):
    id: str
    match_score: Optional[int] = None
    match_gaps: list[str] = []
    created_at: datetime
    updated_at: datetime

class StageUpdate(BaseModel):
    stage: str

class NotesUpdate(BaseModel):
    notes: str

class ScoreRequest(BaseModel):
    user_skills: list[str]