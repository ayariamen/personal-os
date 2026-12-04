"""Tests for multi-user isolation, authorization, and cross-user tampering protection."""

def test_user_cannot_access_other_users_conversation(client, admin_headers, student_headers):
    # 1. Admin creates a conversation
    admin_res = client.post(
        "/api/chat",
        headers=admin_headers,
        json={"message": "Admin secret research notes"}
    )
    assert admin_res.status_code == 200
    admin_conv_id = admin_res.json()["conversation_id"]

    # 2. Student user attempts to read Admin's conversation messages
    student_get_res = client.get(
        f"/api/conversations/{admin_conv_id}/messages",
        headers=student_headers
    )
    assert student_get_res.status_code == 200
    # Returns empty array because ownership check filters out non-owned conversation
    assert student_get_res.json() == []

    # 3. Student user attempts to delete Admin's conversation
    student_del_res = client.delete(
        f"/api/conversations/{admin_conv_id}",
        headers=student_headers
    )
    assert student_del_res.status_code == 404 # Not found or access denied

    # 4. Student listing conversations must NOT include Admin's conversation
    student_list_res = client.get(
        "/api/conversations",
        headers=student_headers
    )
    assert student_list_res.status_code == 200
    assert not any(c["id"] == admin_conv_id for c in student_list_res.json())

def test_user_cannot_review_other_users_proposal(client, admin_headers, student_headers):
    # 1. Admin generates a proposal
    admin_res = client.post(
        "/api/chat",
        headers=admin_headers,
        json={"message": "propose mastery for rop"}
    )
    assert admin_res.status_code == 200
    proposal = admin_res.json().get("proposal")
    assert proposal is not None
    prop_id = proposal["id"]

    # 2. Student attempts to approve Admin's proposal
    student_review = client.post(
        f"/api/proposals/{prop_id}/review",
        headers=student_headers,
        json={"action": "approve"}
    )
    assert student_review.status_code == 404 # Denied / not found for student
