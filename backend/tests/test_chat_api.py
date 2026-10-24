"""Tests for Chat API success, error handling, conversation persistence, and retrieval."""

def test_health_endpoint(client):
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "healthy"
    assert data["model_provider"] == "mock"

def test_chat_unauthorized_fails(client):
    res = client.post("/api/chat", json={"message": "Hello Aegis"})
    assert res.status_code == 401
    assert "detail" in res.json()

def test_chat_invalid_token_fails(client):
    res = client.post(
        "/api/chat",
        headers={"Authorization": "Bearer completely-bogus-token"},
        json={"message": "Hello Aegis"}
    )
    assert res.status_code == 401

def test_chat_success_and_conversation_persistence(client, admin_headers):
    # 1. Send first message
    payload = {
        "message": "Give me an x86_64 stack overflow challenge",
        "client_context": {
            "academicTarget": 13.0,
            "subjects": [
                {
                    "id": "theorie_graphes",
                    "name": "Théorie des graphes",
                    "code": "TG",
                    "coefficient": 2.0,
                    "regime": "EXAM",
                    "confirmedGrades": {"cc": 14.0, "exam": None}
                }
            ],
            "cyberSkills": [
                {
                    "id": "pwn",
                    "title": "Binary Exploitation",
                    "isSpecialization": True,
                    "children": [
                        {"id": "pwn-rop", "title": "ROP Chains", "mastery": 40, "status": "in_progress"}
                    ]
                }
            ]
        }
    }
    res = client.post("/api/chat", headers=admin_headers, json=payload)
    assert res.status_code == 200
    data = res.json()
    assert "conversation_id" in data
    conv_id = data["conversation_id"]
    assert "message" in data
    assert data["message"]["sender"] == "assistant"
    assert len(data["message"]["text"]) > 10

    # 2. Verify conversation is listed
    list_res = client.get("/api/conversations", headers=admin_headers)
    assert list_res.status_code == 200
    convs = list_res.json()
    assert any(c["id"] == conv_id for c in convs)

    # 3. Verify messages are retrieved
    msg_res = client.get(f"/api/conversations/{conv_id}/messages", headers=admin_headers)
    assert msg_res.status_code == 200
    msgs = msg_res.json()
    assert len(msgs) >= 2 # user message + assistant message
    assert msgs[0]["sender"] == "user"
    assert msgs[1]["sender"] == "assistant"

def test_chat_empty_message_validation(client, admin_headers):
    res = client.post("/api/chat", headers=admin_headers, json={"message": ""})
    assert res.status_code == 422 # Pydantic validation error
