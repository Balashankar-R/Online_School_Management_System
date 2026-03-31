import os
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

_client = None
_db = None


def get_db():
    global _client, _db
    if _db is not None:
        return _db
    uri = os.getenv("MONGODB_URI")
    if not uri:
        raise RuntimeError("Missing MONGODB_URI")
    _client = MongoClient(uri, maxPoolSize=20)
    # DB is selected from URI; fall back to school_sis if missing.
    try:
        db_from_uri = _client.get_default_database()
    except Exception:
        db_from_uri = None
    _db = db_from_uri if db_from_uri is not None else _client["school_sis"]
    return _db

def fetch_marks_for_student(student_id: int):
    """Fetch all grades (marks) for a student ordered by time for trajectory/PCI."""
    db = get_db()
    pipeline = [
        {"$match": {"student_id": int(student_id)}},
        {"$lookup": {"from": "Assignments", "localField": "assignment_id", "foreignField": "_id", "as": "a"}},
        {"$unwind": {"path": "$a", "preserveNullAndEmptyArrays": True}},
        {"$project": {"id": 1, "student_id": 1, "assignment_id": 1, "marks_obtained": 1, "graded_at": 1, "subject_id": "$a.subject_id", "max_marks": "$a.max_marks"}},
        {"$sort": {"graded_at": 1, "_id": 1}},
    ]
    return list(db["Grades"].aggregate(pipeline))

def fetch_marks_for_class(class_id: int):
    """Fetch marks for all students in a class for class-level trajectory."""
    db = get_db()
    cid = int(class_id)
    pipeline = [
        {"$lookup": {"from": "Enrollments", "localField": "student_id", "foreignField": "student_id", "as": "e"}},
        {"$match": {"e": {"$elemMatch": {"class_id": cid}}}},
        {"$lookup": {"from": "Assignments", "localField": "assignment_id", "foreignField": "_id", "as": "a"}},
        {"$unwind": {"path": "$a", "preserveNullAndEmptyArrays": True}},
        {"$project": {"student_id": 1, "marks_obtained": 1, "graded_at": 1, "subject_id": "$a.subject_id", "max_marks": "$a.max_marks"}},
        {"$sort": {"student_id": 1, "graded_at": 1, "_id": 1}},
    ]
    return list(db["Grades"].aggregate(pipeline))

def fetch_all_marks_by_subject():
    """Fetch all grades grouped by subject for SDIM correlation analysis."""
    db = get_db()
    pipeline = [
        {"$lookup": {"from": "Assignments", "localField": "assignment_id", "foreignField": "_id", "as": "a"}},
        {"$unwind": {"path": "$a", "preserveNullAndEmptyArrays": True}},
        {"$project": {"student_id": 1, "marks_obtained": 1, "graded_at": 1, "subject_id": "$a.subject_id", "max_marks": "$a.max_marks"}},
        {"$sort": {"graded_at": 1, "_id": 1}},
    ]
    return list(db["Grades"].aggregate(pipeline))

def fetch_marks_for_single_student_sdim(student_id: int):
    """Fetch grades grouped by subject for a specific student for similarity analysis."""
    db = get_db()
    pipeline = [
        {"$match": {"student_id": int(student_id)}},
        {"$lookup": {"from": "Assignments", "localField": "assignment_id", "foreignField": "_id", "as": "a"}},
        {"$unwind": {"path": "$a", "preserveNullAndEmptyArrays": True}},
        {"$project": {"student_id": 1, "marks_obtained": 1, "graded_at": 1, "subject_id": "$a.subject_id", "max_marks": "$a.max_marks"}},
        {"$sort": {"graded_at": 1, "_id": 1}},
    ]
    return list(db["Grades"].aggregate(pipeline))

def get_subject_ids():
    db = get_db()
    docs = db["Subjects"].find({}, {"_id": 1, "name": 1})
    return {int(d["_id"]): d.get("name", "") for d in docs}

def upsert_trajectory_metrics(student_id: int, momentum: float, stability: float, recovery_score: float, ceiling_behavior: float):
    db = get_db()
    db["TrajectoryMetrics"].insert_one(
        {
            "student_id": int(student_id),
            "momentum": float(momentum),
            "stability": float(stability),
            "recovery_score": float(recovery_score),
            "ceiling_behavior": float(ceiling_behavior),
            "calculated_at": __import__("datetime").datetime.utcnow(),
        }
    )

def upsert_pci(student_id: int, pci_score: float, volatility_class: str):
    db = get_db()
    db["PredictabilityIndex"].insert_one(
        {
            "student_id": int(student_id),
            "pci_score": float(pci_score),
            "volatility_class": volatility_class,
            "analysis_date": __import__("datetime").datetime.utcnow(),
        }
    )

def upsert_subject_influence(subject_a: int, subject_b: int, correlation_strength: float, dependency_weight: float):
    db = get_db()
    db["SubjectInfluenceGraph"].insert_one(
        {
            "subject_a": int(subject_a),
            "subject_b": int(subject_b),
            "correlation_strength": float(correlation_strength),
            "dependency_weight": float(dependency_weight),
        }
    )
