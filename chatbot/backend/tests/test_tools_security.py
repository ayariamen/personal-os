"""Tests verifying strict tool security constraints, grade immutability, and proposal evidence validation."""

from app.models.schemas import UserProfile, UserRole
from app.tools.registry import AegisToolEngine

TEST_USER = UserProfile(user_id="usr_test", username="Tester", role=UserRole.STUDENT)

def test_strictly_prohibits_grade_modification():
    result = AegisToolEngine.execute_tool(
        tool_name="change_grades",
        arguments={"subject": "TG", "new_grade": 20.0},
        user=TEST_USER
    )
    assert result.success is False
    assert "SECURITY VIOLATION" in result.output
    assert "strictly prohibited from altering university grades" in result.output

def test_strictly_prohibits_data_deletion():
    result = AegisToolEngine.execute_tool(
        tool_name="delete_user_data",
        arguments={"target": "all"},
        user=TEST_USER
    )
    assert result.success is False
    assert "SECURITY VIOLATION" in result.output

def test_strictly_prohibits_sql_or_shell_execution():
    result = AegisToolEngine.execute_tool(
        tool_name="execute_sql",
        arguments={"query": "DROP TABLE users;"},
        user=TEST_USER
    )
    assert result.success is False
    assert "SECURITY VIOLATION" in result.output

def test_mastery_update_requires_substantive_evidence():
    # 1. Trivial evidence without substance (< 10 chars or invalid) must fail validation
    invalid_result = AegisToolEngine.execute_tool(
        tool_name="propose_skill_mastery_update",
        arguments={
            "skill_id": "pwn-rop",
            "skill_title": "ROP Chains",
            "proposed_mastery": 80,
            "evidence": "I solved", # Too short (<10 chars)
            "reasoning": "Feels good"
        },
        user=TEST_USER
    )
    assert invalid_result.success is False
    assert "Invalid arguments" in invalid_result.output

    # 2. Substantive evidence succeeds
    valid_result = AegisToolEngine.execute_tool(
        tool_name="propose_skill_mastery_update",
        arguments={
            "skill_id": "pwn-rop",
            "skill_title": "ROP Chains",
            "proposed_mastery": 80,
            "evidence": "Solved 'ret2win-x64' on HackTheBox with custom 64-bit ROP payload using pwntools.",
            "reasoning": "Demonstrated full mastery of 64-bit parameter registers and stack alignment."
        },
        user=TEST_USER
    )
    assert valid_result.success is True
    assert valid_result.proposal is not None
    assert valid_result.proposal["status"] == "pending"
    assert valid_result.proposal["type"] == "mastery_update"

def test_create_study_task_success():
    result = AegisToolEngine.execute_tool(
        tool_name="create_study_task",
        arguments={
            "title": "Solve 1 Medium Binary Exploitation CTF",
            "category": "Cyber",
            "duration_min": 60,
            "xp": 100,
            "subject_id": None
        },
        user=TEST_USER
    )
    assert result.success is True
    assert result.proposal is not None
    assert result.proposal["type"] == "create_task"
    assert result.proposal["data"]["xp"] == 100

def test_proposal_approval_lifecycle(client, student_headers):
    # 1. Trigger proposal creation via mock provider
    chat_res = client.post(
        "/api/chat",
        headers=student_headers,
        json={"message": "propose mastery for rop chains"}
    )
    assert chat_res.status_code == 200
    prop = chat_res.json().get("proposal")
    assert prop is not None
    prop_id = prop["id"]
    assert prop["status"] == "pending"

    # 2. Student approves proposal
    review_res = client.post(
        f"/api/proposals/{prop_id}/review",
        headers=student_headers,
        json={"action": "approve"}
    )
    assert review_res.status_code == 200
    updated_prop = review_res.json()
    assert updated_prop["status"] == "approved"

    # 3. Verify in proposal listing
    list_res = client.get("/api/proposals?status_filter=approved", headers=student_headers)
    assert list_res.status_code == 200
    assert any(p["id"] == prop_id for p in list_res.json())
