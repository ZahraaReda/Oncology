"""Session helpers and role checks.

@login_required      doctors only (every existing doctor route)
@patient_required    patients only (the patient portal)
@role_required(...)  any listed role
"""
from functools import wraps

from flask import g, session

from db import get_db, to_id
from errors import ApiError


def start_session(user, remember):
    session.clear()
    session["user_id"] = str(user["_id"])
    session["version"] = user["session_version"]
    session.permanent = bool(remember)  # False = cookie ends when the browser closes


def new_user(**fields):
    """A complete user document (so every account has the same fields)."""
    return {"phone": "", "password_hash": None, "specialty": "Dermatologist", "oauth_provider": None,
            "oauth_sub": None, "session_version": 0, "role": "doctor", **fields}


def current_user():
    user_id = to_id(session.get("user_id"))
    user = get_db().users.find_one({"_id": user_id}) if user_id else None
    if not user or user["session_version"] != session.get("version"):
        session.clear()
        return None
    return user


def role_required(*roles):
    """Sets g.user, or answers 401 (not logged in) / 403 (wrong kind of account)."""
    def decorator(view):
        @wraps(view)
        def wrapper(*args, **kwargs):
            g.user = current_user()
            if g.user is None:
                raise ApiError("Please log in to continue.", 401)
            if g.user.get("role", "doctor") not in roles:  # accounts made before roles existed are doctors
                raise ApiError("This page is not available for your account type.", 403)
            return view(*args, **kwargs)
        return wrapper
    return decorator


login_required = role_required("doctor")
patient_required = role_required("patient")


def public_user(user):
    role = user.get("role", "doctor")
    data = {
        "id": str(user["_id"]),
        "fullName": user["full_name"],
        "email": user["email"],
        "role": role,
        "specialty": user["specialty"] if role == "doctor" else "Patient",
    }
    if role == "patient":
        record = get_db().patients.find_one({"user_id": user["_id"]}, {"code": 1})
        data["patientCode"] = record["code"] if record else None
    return data
