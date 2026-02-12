import os
import uuid
import hashlib
import hmac
import time
import json
from datetime import datetime, timezone
from functools import wraps

import bcrypt
import jwt
from flask import Flask, request, jsonify, g
from flask_cors import CORS
from pymongo import MongoClient
from bson import ObjectId

app = Flask(__name__)
CORS(app, supports_credentials=True)

SECRET_KEY = os.environ.get("JWT_SECRET", "lovehub-secret-key-2026")
MONGO_URI = os.environ.get("MONGO_URI", "mongodb://localhost:27017")

client = MongoClient(MONGO_URI)
db = client["lovehub"]

users_col = db["users"]
projects_col = db["projects"]
answers_col = db["answers"]
media_col = db["media"]

# Ensure indexes
users_col.create_index("email", unique=True)
projects_col.create_index("user_id")
projects_col.create_index("share_id", unique=True)
answers_col.create_index("project_id")


def json_serial(obj):
    if isinstance(obj, ObjectId):
        return str(obj)
    if isinstance(obj, datetime):
        return obj.isoformat()
    raise TypeError(f"Type {type(obj)} not serializable")


def to_json(doc):
    if doc is None:
        return None
    doc["id"] = str(doc.pop("_id"))
    return json.loads(json.dumps(doc, default=json_serial))


def generate_token(user_id, email):
    return jwt.encode(
        {"user_id": user_id, "email": email, "exp": time.time() + 86400 * 7},
        SECRET_KEY,
        algorithm="HS256",
    )


def auth_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
        if not token:
            return jsonify({"error": "Token required"}), 401
        try:
            data = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
            g.user_id = data["user_id"]
            g.email = data["email"]
        except jwt.ExpiredSignatureError:
            return jsonify({"error": "Token expired"}), 401
        except jwt.InvalidTokenError:
            return jsonify({"error": "Invalid token"}), 401
        return f(*args, **kwargs)
    return decorated


# ─── AUTH ──────────────────────────────────────────────
@app.route("/api/auth/register", methods=["POST"])
def register():
    data = request.get_json()
    if not data:
        return jsonify({"error": "JSON body required"}), 400
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    name = (data.get("name") or "").strip()
    if not email or not password:
        return jsonify({"error": "Email and password required"}), 400
    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400
    if users_col.find_one({"email": email}):
        return jsonify({"error": "Email already registered"}), 409
    hashed = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()
    user = {
        "email": email,
        "password": hashed,
        "name": name or email.split("@")[0],
        "created_at": datetime.now(timezone.utc),
    }
    result = users_col.insert_one(user)
    user_id = str(result.inserted_id)
    token = generate_token(user_id, email)
    return jsonify({"token": token, "user": {"id": user_id, "email": email, "name": user["name"]}}), 201


@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.get_json()
    if not data:
        return jsonify({"error": "JSON body required"}), 400
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    if not email or not password:
        return jsonify({"error": "Email and password required"}), 400
    user = users_col.find_one({"email": email})
    if not user or not bcrypt.checkpw(password.encode(), user["password"].encode()):
        return jsonify({"error": "Invalid credentials"}), 401
    user_id = str(user["_id"])
    token = generate_token(user_id, email)
    return jsonify({"token": token, "user": {"id": user_id, "email": email, "name": user.get("name", "")}})


@app.route("/api/auth/me", methods=["GET"])
@auth_required
def me():
    user = users_col.find_one({"_id": ObjectId(g.user_id)})
    if not user:
        return jsonify({"error": "User not found"}), 404
    return jsonify({"user": {"id": g.user_id, "email": user["email"], "name": user.get("name", "")}})


# ─── PROJECTS ──────────────────────────────────────────
@app.route("/api/projects", methods=["GET"])
@auth_required
def list_projects():
    projects = list(projects_col.find({"user_id": g.user_id}).sort("created_at", -1))
    return jsonify({"projects": [to_json(p) for p in projects]})


@app.route("/api/projects", methods=["POST"])
@auth_required
def create_project():
    data = request.get_json()
    if not data:
        return jsonify({"error": "JSON body required"}), 400
    project_type = data.get("type")
    if project_type not in ("confession", "story", "lovegame"):
        return jsonify({"error": "Invalid project type"}), 400
    title = (data.get("title") or "").strip()
    if not title:
        return jsonify({"error": "Title required"}), 400

    default_content = get_default_content(project_type)
    project = {
        "user_id": g.user_id,
        "type": project_type,
        "title": title,
        "share_id": uuid.uuid4().hex[:12],
        "content": data.get("content", default_content),
        "settings": data.get("settings", {}),
        "created_at": datetime.now(timezone.utc),
        "updated_at": datetime.now(timezone.utc),
    }
    result = projects_col.insert_one(project)
    project["_id"] = result.inserted_id
    return jsonify({"project": to_json(project)}), 201


@app.route("/api/projects/<project_id>", methods=["GET"])
@auth_required
def get_project(project_id):
    try:
        project = projects_col.find_one({"_id": ObjectId(project_id), "user_id": g.user_id})
    except Exception:
        return jsonify({"error": "Invalid project ID"}), 400
    if not project:
        return jsonify({"error": "Project not found"}), 404
    return jsonify({"project": to_json(project)})


@app.route("/api/projects/<project_id>", methods=["PUT"])
@auth_required
def update_project(project_id):
    data = request.get_json()
    if not data:
        return jsonify({"error": "JSON body required"}), 400
    try:
        project = projects_col.find_one({"_id": ObjectId(project_id), "user_id": g.user_id})
    except Exception:
        return jsonify({"error": "Invalid project ID"}), 400
    if not project:
        return jsonify({"error": "Project not found"}), 404

    update_fields = {}
    for field in ("title", "content", "settings"):
        if field in data:
            update_fields[field] = data[field]
    update_fields["updated_at"] = datetime.now(timezone.utc)

    projects_col.update_one({"_id": ObjectId(project_id)}, {"$set": update_fields})
    updated = projects_col.find_one({"_id": ObjectId(project_id)})
    return jsonify({"project": to_json(updated)})


@app.route("/api/projects/<project_id>", methods=["DELETE"])
@auth_required
def delete_project(project_id):
    try:
        result = projects_col.delete_one({"_id": ObjectId(project_id), "user_id": g.user_id})
    except Exception:
        return jsonify({"error": "Invalid project ID"}), 400
    if result.deleted_count == 0:
        return jsonify({"error": "Project not found"}), 404
    answers_col.delete_many({"project_id": project_id})
    return jsonify({"message": "Project deleted"})


# ─── PUBLIC SHARE ──────────────────────────────────────
@app.route("/api/public/<share_id>", methods=["GET"])
def get_public_project(share_id):
    project = projects_col.find_one({"share_id": share_id})
    if not project:
        return jsonify({"error": "Project not found"}), 404
    p = to_json(project)
    p.pop("user_id", None)
    return jsonify({"project": p})


@app.route("/api/public/<share_id>/answer", methods=["POST"])
def submit_answer(share_id):
    project = projects_col.find_one({"share_id": share_id})
    if not project:
        return jsonify({"error": "Project not found"}), 404
    data = request.get_json()
    if not data:
        return jsonify({"error": "JSON body required"}), 400
    answer = {
        "project_id": str(project["_id"]),
        "share_id": share_id,
        "data": data.get("data", {}),
        "created_at": datetime.now(timezone.utc),
    }
    answers_col.insert_one(answer)
    return jsonify({"message": "Answer submitted"}), 201


@app.route("/api/projects/<project_id>/answers", methods=["GET"])
@auth_required
def get_answers(project_id):
    project = projects_col.find_one({"_id": ObjectId(project_id), "user_id": g.user_id})
    if not project:
        return jsonify({"error": "Project not found"}), 404
    answers = list(answers_col.find({"project_id": project_id}).sort("created_at", -1))
    return jsonify({"answers": [to_json(a) for a in answers]})


# ─── HELPERS ───────────────────────────────────────────
def get_default_content(project_type):
    if project_type == "confession":
        return {
            "recipient_name": "",
            "sender_name": "",
            "message": "",
            "questions": [
                {"id": "q1", "text": "What do you love most about me?", "type": "text"},
                {"id": "q2", "text": "Rate our chemistry", "type": "rating"},
                {"id": "q3", "text": "Our song?", "type": "text"},
            ],
            "theme_color": "#e11d48",
            "bg_style": "hearts",
        }
    elif project_type == "story":
        return {
            "couple_names": ["", ""],
            "start_date": "",
            "chapters": [
                {"id": "ch1", "title": "How We Met", "text": "", "image_url": ""},
                {"id": "ch2", "title": "First Date", "text": "", "image_url": ""},
                {"id": "ch3", "title": "Our Future", "text": "", "image_url": ""},
            ],
            "theme_color": "#e11d48",
        }
    elif project_type == "lovegame":
        return {
            "player_names": ["", ""],
            "rounds": [
                {"id": "r1", "question": "Who said 'I love you' first?", "options": ["Player 1", "Player 2"], "correct": 0},
                {"id": "r2", "question": "Who is the better cook?", "options": ["Player 1", "Player 2"], "correct": 0},
                {"id": "r3", "question": "Who takes longer to get ready?", "options": ["Player 1", "Player 2"], "correct": 0},
                {"id": "r4", "question": "Who is more romantic?", "options": ["Player 1", "Player 2"], "correct": 0},
                {"id": "r5", "question": "Who apologizes first after an argument?", "options": ["Player 1", "Player 2"], "correct": 0},
            ],
            "theme_color": "#e11d48",
        }
    return {}


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
