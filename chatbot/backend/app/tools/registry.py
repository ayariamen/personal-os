"""Application Tools & Permissions Engine for Aegis OS.
Implements safe read tools, validated proposals, and strict prohibition of unsafe actions.
"""

from typing import Dict, Any, List, Optional
from datetime import datetime
from pydantic import ValidationError

from app.models.schemas import (
    ProposeMasterySchema,
    CreateStudyTaskSchema,
    CreateCareerMilestoneSchema,
    ProposalPayload,
    UserProfile
)
from app.database import save_proposal

PROHIBITED_TOOLS = [
    "change_grades",
    "modify_grade",
    "delete_user_data",
    "delete_record",
    "execute_sql",
    "execute_shell",
    "filesystem_access"
]

AEGIS_TOOLS_DEFINITIONS = [
    {
        "type": "function",
        "function": {
            "name": "propose_skill_mastery_update",
            "description": "Propose an increase in mastery percentage for a cybersecurity or academic skill based on verified practical evidence. Does NOT directly modify without valid evidence.",
            "parameters": {
                "type": "object",
                "properties": {
                    "skill_id": {"type": "string", "description": "Skill identifier, e.g. 'pwn-rop', 'rev-gdb', 'theorie_graphes'"},
                    "skill_title": {"type": "string", "description": "Readable title of the skill"},
                    "proposed_mastery": {"type": "integer", "minimum": 1, "maximum": 100, "description": "Proposed mastery percentage"},
                    "evidence": {"type": "string", "description": "Specific evidence of demonstrated understanding (e.g., solved CTF challenge, written exploit, clean explanation)"},
                    "reasoning": {"type": "string", "description": "Coaching evaluation justifying why this mastery level is merited"}
                },
                "required": ["skill_id", "skill_title", "proposed_mastery", "evidence", "reasoning"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "create_study_task",
            "description": "Create a structured study task or focus session recommendation for the user.",
            "parameters": {
                "type": "object",
                "properties": {
                    "title": {"type": "string", "description": "Actionable task title"},
                    "category": {"type": "string", "enum": ["Academic", "Cyber", "Career", "Productivity"]},
                    "duration_min": {"type": "integer", "minimum": 5, "maximum": 360, "description": "Recommended focus duration in minutes"},
                    "xp": {"type": "integer", "minimum": 10, "maximum": 500, "description": "XP reward upon completion"},
                    "subject_id": {"type": "string", "description": "Optional academic subject code if applicable"}
                },
                "required": ["title", "category", "duration_min", "xp"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "create_career_milestone",
            "description": "Propose a professional milestone (e.g. CV improvement, GitHub repository release, CTF writeup publication).",
            "parameters": {
                "type": "object",
                "properties": {
                    "title": {"type": "string", "description": "Milestone title"},
                    "category": {"type": "string", "description": "Category: Portfolio, Interview, Certification, Networking"},
                    "description": {"type": "string", "description": "Specific objective and steps to achieve"},
                    "target_date": {"type": "string", "description": "Target date string"}
                },
                "required": ["title", "category", "description"]
            }
        }
    }
]

class ToolExecutionResult:
    def __init__(self, success: bool, output: str, proposal: Optional[Dict[str, Any]] = None):
        self.success = success
        self.output = output
        self.proposal = proposal

class AegisToolEngine:
    """Executes safe application tools with server-side validation and ownership enforcement."""

    @staticmethod
    def execute_tool(
        tool_name: str,
        arguments: Dict[str, Any],
        user: UserProfile,
        client_context: Optional[Dict[str, Any]] = None
    ) -> ToolExecutionResult:
        # 1. Enforce strict security prohibitions
        if tool_name.lower() in PROHIBITED_TOOLS or "grade" in tool_name.lower() and "propose" not in tool_name.lower():
            return ToolExecutionResult(
                success=False,
                output="SECURITY VIOLATION: The AI coach is strictly prohibited from altering university grades or executing destructive system commands."
            )

        if "delete" in tool_name.lower() or "drop" in tool_name.lower() or "exec" in tool_name.lower():
            return ToolExecutionResult(
                success=False,
                output="SECURITY VIOLATION: Deletion and execution tools are unauthorized."
            )

        # 2. Tool: propose_skill_mastery_update
        if tool_name == "propose_skill_mastery_update":
            try:
                validated = ProposeMasterySchema(**arguments)
            except ValidationError as ve:
                return ToolExecutionResult(
                    success=False,
                    output=f"Invalid arguments for mastery proposal: {ve.errors()}"
                )

            # Check that evidence is substantive (not empty or trivial)
            if len(validated.evidence.strip()) < 10:
                return ToolExecutionResult(
                    success=False,
                    output="Rejected: A skill mastery proposal requires substantive practical evidence (e.g. completed challenge, exploit, or technical demonstration)."
                )

            # Save proposal to persistent database
            prop_dict = save_proposal(
                user_id=user.user_id,
                prop_type="mastery_update",
                title=f"Mastery Update: {validated.skill_title} -> {validated.proposed_mastery}%",
                description=validated.reasoning,
                evidence=validated.evidence,
                data={
                    "skill_id": validated.skill_id,
                    "skill_title": validated.skill_title,
                    "proposed_mastery": validated.proposed_mastery
                }
            )

            return ToolExecutionResult(
                success=True,
                output=f"Mastery update proposal registered for '{validated.skill_title}' ({validated.proposed_mastery}%). Awaiting student confirmation.",
                proposal=prop_dict
            )

        # 3. Tool: create_study_task
        elif tool_name == "create_study_task":
            try:
                validated = CreateStudyTaskSchema(**arguments)
            except ValidationError as ve:
                return ToolExecutionResult(
                    success=False,
                    output=f"Invalid arguments for study task: {ve.errors()}"
                )

            prop_dict = save_proposal(
                user_id=user.user_id,
                prop_type="create_task",
                title=f"Task: {validated.title}",
                description=f"Recommended focus sprint ({validated.duration_min}m, +{validated.xp} XP)",
                evidence=None,
                data={
                    "title": validated.title,
                    "category": validated.category,
                    "duration_min": validated.duration_min,
                    "xp": validated.xp,
                    "subject_id": validated.subject_id
                }
            )

            return ToolExecutionResult(
                success=True,
                output=f"Study task proposal created: '{validated.title}' (+{validated.xp} XP).",
                proposal=prop_dict
            )

        # 4. Tool: create_career_milestone
        elif tool_name == "create_career_milestone":
            try:
                validated = CreateCareerMilestoneSchema(**arguments)
            except ValidationError as ve:
                return ToolExecutionResult(
                    success=False,
                    output=f"Invalid arguments for career milestone: {ve.errors()}"
                )

            prop_dict = save_proposal(
                user_id=user.user_id,
                prop_type="career_milestone",
                title=f"Milestone: {validated.title}",
                description=validated.description,
                evidence=None,
                data={
                    "title": validated.title,
                    "category": validated.category,
                    "description": validated.description,
                    "target_date": validated.target_date
                }
            )

            return ToolExecutionResult(
                success=True,
                output=f"Career milestone proposed: '{validated.title}'.",
                proposal=prop_dict
            )

        else:
            return ToolExecutionResult(
                success=False,
                output=f"Unknown tool '{tool_name}'."
            )
