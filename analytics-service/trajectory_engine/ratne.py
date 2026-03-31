"""
Relative Academic Trajectory Normalization Engine (RATNE).
Marks-only analytics: momentum, stability, recovery, ceiling behavior.
"""
import numpy as np
from typing import List, Dict, Any


def _to_series(records: List[Dict[str, Any]]) -> np.ndarray:
    """Extract marks time series (normalized 0-1 by max_marks where available)."""
    if not records:
        return np.array([])
    values = []
    for r in records:
        m = float(r.get("marks_obtained", 0))
        max_m = float(r.get("max_marks") or 100)
        values.append(m / max_m if max_m else m / 100)
    return np.array(values)


def compute_momentum(series: np.ndarray) -> float:
    """Direction and strength of performance change (linear regression slope)."""
    if len(series) < 2:
        return 0.0
    x = np.arange(len(series), dtype=float)
    slope = np.polyfit(x, series, 1)[0]
    return float(slope)


def compute_stability(series: np.ndarray) -> float:
    """Inverse of volatility: higher = more stable. 1 / (1 + std)."""
    if len(series) < 2:
        return 1.0
    std = np.std(series)
    return float(1.0 / (1.0 + std))


def compute_recovery_score(series: np.ndarray) -> float:
    """Speed of rebound after a drop: compare dips to subsequent values."""
    if len(series) < 3:
        return 0.5
    recoveries = 0
    count = 0
    for i in range(1, len(series) - 1):
        if series[i] < series[i - 1]:
            # had a drop; check if next is higher
            if series[i + 1] > series[i]:
                recoveries += 1
            count += 1
    if count == 0:
        return 0.5
    return float(recoveries / count)


def compute_ceiling_behavior(series: np.ndarray) -> float:
    """Plateau detection: high if recent values are flat near top."""
    if len(series) < 3:
        return 0.0
    tail = series[-min(5, len(series)):]
    std_tail = np.std(tail)
    mean_tail = np.mean(tail)
    # low std and high mean -> ceiling
    plateau = (1.0 - min(std_tail, 1.0)) * mean_tail
    return float(plateau)


def run_ratne(records: List[Dict[str, Any]]) -> Dict[str, float]:
    """Compute all RATNE metrics from marks records."""
    series = _to_series(records)
    if len(series) == 0:
        return {
            "momentum": 0.0,
            "stability": 0.5,
            "recovery_score": 0.5,
            "ceiling_behavior": 0.0,
        }
    return {
        "momentum": compute_momentum(series),
        "stability": compute_stability(series),
        "recovery_score": compute_recovery_score(series),
        "ceiling_behavior": compute_ceiling_behavior(series),
    }
