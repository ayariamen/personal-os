"""Pydantic schemas for request validation, responses, tools, and proposals."""

from enum import Enum
from typing import List, Optional, Dict, Any, Literal
from pydantic import BaseModel, Field

class UserRole(str, Enum):
    ADMIN = "admin"
    STUDENT = "student"
    GUEST = "guest"

class UserProfile(BaseModel):
    user_id: str
    username: str
    role: UserRole = UserRole.STUDENT
    created_at: Optional[str] = None

class MessageSender(str, Enum):
    USER = "user"
    ASSISTANT = "assistant"
    SYSTEM = "system"

class ActionChip(BaseModel):
    label: str
    action: str = "ask"
    query: Optional[str] = None
    view: Optional[str] = None

class ProposalStatus(str, Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"

class ProposalPayload(BaseModel):
    id: str
    type: Literal["mastery_update", "create_task", "career_milestone"]
    user_id: str
    title: str
    description: str
    evidence: Optional[str] = None
    data: Dict[str, Any] = Field(default_factory=dict)
    status: ProposalStatus = ProposalStatus.PENDING
    created_at: str

class ChatMessage(BaseModel):
    id: Optional[str] = None
    sender: MessageSender
    text: str
    timestamp: Optional[str] = None
    actions: Optional[List[ActionChip]] = None
    proposal: Optional[ProposalPayload] = None

class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000)
    conversation_id: Optional[str] = None
    client_context: Optional[Dict[str, Any]] = None

class ChatResponse(BaseModel):
    conversation_id: str
    message: ChatMessage
    actions: List[ActionChip] = Field(default_factory=list)
    proposal: Optional[ProposalPayload] = None
    provider_info: Optional[Dict[str, Any]] = None

class ConversationSummary(BaseModel):
    id: str
    user_id: str
    title: str
    created_at: str
    updated_at: str
    message_count: int

# Tool Action Schemas
class ProposeMasterySchema(BaseModel):
    skill_id: str = Field(..., min_length=1, description="ID of the cybersecurity or academic skill")
    skill_title: str = Field(..., min_length=1, description="Human readable title of the skill")
    proposed_mastery: int = Field(..., ge=1, le=100, description="Proposed mastery percentage from 1 to 100")
    evidence: str = Field(..., min_length=10, description="Mandatory practical demonstration or challenge result proof")
    reasoning: str = Field(..., min_length=5, description="Explanation why this mastery update is proposed")

class CreateStudyTaskSchema(BaseModel):
    title: str = Field(..., min_length=3, max_length=200, description="Task title")
    category: str = Field(default="Cyber", description="Category: Academic, Cyber, or Career")
    duration_min: int = Field(default=30, ge=5, le=360, description="Estimated duration in minutes")
    xp: int = Field(default=50, ge=10, le=500, description="XP rewarded upon completion")
    subject_id: Optional[str] = Field(default=None, description="Related subject ID if academic")

class CreateCareerMilestoneSchema(BaseModel):
    title: str = Field(..., min_length=3, max_length=200, description="Milestone title")
    category: str = Field(default="Career", description="Category: Portfolio, Interview, Certification")
    description: str = Field(..., min_length=5, description="Detailed description of the milestone")
    target_date: Optional[str] = Field(default=None, description="Optional target completion date")

class ProposalReviewRequest(BaseModel):
    action: Literal["approve", "reject"]
