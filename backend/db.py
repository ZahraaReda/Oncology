"""MongoDB helper.

Collections
  users            doctors and patients (role field; email is unique)
  patients         one document per patient; screenings and examinations are embedded lists.
                   Patients who registered themselves also have user_id (their login in users)
  appointments     one document per appointment (doctor_id, patient_id are ObjectIds)
  password_resets  one-time reset tokens (_id = hash of the token)
  counters         running number for patient codes (P-1001, P-1002 ...)
"""
from bson import ObjectId
from bson.errors import InvalidId
from flask import current_app
from pymongo import MongoClient, ReturnDocument
from pymongo.errors import PyMongoError


def get_db():
    return current_app.extensions["mongo_db"]


def to_id(value):
    """'65f1...' -> ObjectId, or None when it is not a valid id."""
    if not isinstance(value, str):
        return None
    try:
        return ObjectId(value)
    except InvalidId:
        return None


def next_patient_code():
    counter = get_db().counters.find_one_and_update(
        {"_id": "patient"}, {"$inc": {"seq": 1}}, upsert=True, return_document=ReturnDocument.AFTER)
    return f"P-{1000 + counter['seq']}"


def init_app(app):
    uri = app.config["MONGO_URI"]
    client = app.config.get("MONGO_CLIENT") or MongoClient(uri, serverSelectionTimeoutMS=4000)
    db = client[app.config["MONGO_DB"]]
    try:  # also proves the server is reachable
        db.users.create_index("email", unique=True)
        db.users.create_index([("oauth_provider", 1), ("oauth_sub", 1)], unique=True,
                              partialFilterExpression={"oauth_sub": {"$type": "string"}})
        db.patients.create_index("doctor_id")
        db.patients.create_index("user_id", unique=True, partialFilterExpression={"user_id": {"$type": "objectId"}})
        db.appointments.create_index([("doctor_id", 1), ("starts_at", 1)])
        db.appointments.create_index("patient_id")
    except PyMongoError as error:
        raise RuntimeError(f"Cannot connect to MongoDB at {uri}. Is it running? ({type(error).__name__})") from error
    app.extensions["mongo_db"] = db
