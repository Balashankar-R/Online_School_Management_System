"""
Subject Dependency & Influence Mapper (SDIM).
Correlation and dependency between subjects from joint marks data.
"""
import numpy as np
from typing import List, Dict, Any
from collections import defaultdict


def _group_by_student_subject(records: List[Dict[str, Any]]) -> Dict[int, Dict[int, List[float]]]:
    """student_id -> subject_id -> list of normalized marks."""
    out = defaultdict(lambda: defaultdict(list))
    for r in records:
        sid = r["student_id"]
        subj = r["subject_id"]
        m = float(r.get("marks_obtained", 0))
        max_m = float(r.get("max_marks", 100) or 100)
        out[sid][subj].append(m / max_m if max_m else m / 100)
    return out


def _subject_means(student_subject_marks: Dict[int, Dict[int, List[float]]]) -> Dict[int, Dict[int, float]]:
    """student_id -> subject_id -> mean mark."""
    out = {}
    for sid, subjs in student_subject_marks.items():
        out[sid] = {}
        for subj, values in subjs.items():
            if values:
                out[sid][subj] = np.mean(values)
    return out


def compute_correlation_matrix(records: List[Dict[str, Any]], subject_ids: List[int]) -> np.ndarray:
    """Compute pairwise correlation of subject mean marks across students."""
    student_subject = _group_by_student_subject(records)
    means = _subject_means(student_subject)
    n = len(subject_ids)
    matrix = np.eye(n)
    
    is_single_student = len(means) == 1
    
    for i, a in enumerate(subject_ids):
        for j, b in enumerate(subject_ids):
            if i >= j:
                continue
                
            if is_single_student:
                sid = list(means.keys())[0]
                if a in means[sid] and b in means[sid]:
                    # Similarity-based mapping for a single student
                    diff = abs(means[sid][a] - means[sid][b])
                    # If diff is 0, corr is 1. If diff is 0.5, corr is 0. If diff is 1, corr is -1.
                    corr = 1.0 - (diff * 2)
                    matrix[i, j] = float(np.clip(corr, -1, 1))
                    matrix[j, i] = matrix[i, j]
                continue

            va, vb = [], []
            for sid, subj_means in means.items():
                if a in subj_means and b in subj_means:
                    va.append(subj_means[a])
                    vb.append(subj_means[b])
            if len(va) >= 3:
                corr = np.corrcoef(va, vb)[0, 1]
                if np.isnan(corr):
                    corr = 0
                matrix[i, j] = float(np.clip(corr, -1, 1))
                matrix[j, i] = matrix[i, j]
    return matrix


def run_sdim(records: List[Dict[str, Any]], subject_id_to_name: Dict[int, str]) -> List[Dict[str, Any]]:
    """Produce subject influence graph: subject_a, subject_b, correlation_strength, dependency_weight."""
    if not records or not subject_id_to_name:
        return []
    subject_ids = list(subject_id_to_name.keys())
    matrix = compute_correlation_matrix(records, subject_ids)
    edges = []
    for i in range(len(subject_ids)):
        for j in range(i + 1, len(subject_ids)):
            c = matrix[i, j]
            if abs(c) < 0.01:
                continue
            strength = abs(c)
            dependency_weight = (c + 1) / 2  # map [-1,1] to [0,1]
            edges.append({
                "subject_a": subject_ids[i],
                "subject_b": subject_ids[j],
                "subject_a_name": subject_id_to_name.get(subject_ids[i], ""),
                "subject_b_name": subject_id_to_name.get(subject_ids[j], ""),
                "correlation_strength": round(strength, 4),
                "dependency_weight": round(dependency_weight, 4),
            })
    return sorted(edges, key=lambda x: -x["correlation_strength"])
