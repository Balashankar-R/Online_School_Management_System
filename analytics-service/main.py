from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from db import (
    fetch_marks_for_student,
    fetch_marks_for_class,
    fetch_all_marks_by_subject,
    get_subject_ids,
    upsert_trajectory_metrics,
    upsert_pci,
    upsert_subject_influence,
    fetch_marks_for_single_student_sdim,
)
from trajectory_engine import run_ratne
from predictability_engine import run_pci
from subject_dependency_engine import run_sdim

app = FastAPI(title="Academic Analytics Service")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/analytics/trajectory/{student_id}")
def get_trajectory(student_id: int):
    records = fetch_marks_for_student(student_id)
    metrics = run_ratne(records)
    try:
        upsert_trajectory_metrics(
            student_id,
            metrics["momentum"],
            metrics["stability"],
            metrics["recovery_score"],
            metrics["ceiling_behavior"],
        )
    except Exception:
        pass
    return {
        "student_id": student_id,
        "trajectory_metrics": metrics,
        "data_points": len(records),
    }


@app.get("/analytics/pci/{student_id}")
def get_pci(student_id: int):
    records = fetch_marks_for_student(student_id)
    result = run_pci(records)
    try:
        upsert_pci(student_id, result["pci_score"], result["volatility_class"])
    except Exception:
        pass
    return {"student_id": student_id, **result}


@app.get("/analytics/subject-dependency")
def get_subject_dependency(student_id: int = Query(None, description="Optional Student ID")):
    if student_id:
        records = fetch_marks_for_single_student_sdim(student_id)
    else:
        records = fetch_all_marks_by_subject()
        
    subject_names = get_subject_ids()
    edges = run_sdim(records, subject_names)
    
    # Only upsert if it's the global calc
    if not student_id:
        for e in edges:
            try:
                upsert_subject_influence(
                    e["subject_a"],
                    e["subject_b"],
                    e["correlation_strength"],
                    e["dependency_weight"],
                )
            except Exception:
                pass
    return {"subject_influence_graph": edges, "subjects": subject_names}


@app.get("/analytics/class-trajectory")
def get_class_trajectory(class_id: int = Query(..., description="Class ID")):
    records = fetch_marks_for_class(class_id)
    by_student = {}
    for r in records:
        sid = r["student_id"]
        if sid not in by_student:
            by_student[sid] = []
        by_student[sid].append(r)
    from trajectory_engine import run_ratne
    out = []
    for sid, recs in by_student.items():
        metrics = run_ratne(recs)
        out.append({"student_id": sid, "trajectory_metrics": metrics})
    return {"class_id": class_id, "students": out}

if __name__ == "__main__":
    import uvicorn
    import os
    port = int(os.getenv("PORT", 5000))
    host = os.getenv("HOST", "127.0.0.1")
    reload = os.getenv("RELOAD", "false").lower() in ("1", "true", "yes", "y")
    uvicorn.run("main:app", host=host, port=port, reload=reload)
