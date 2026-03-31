"""
Predictive Consistency Index (PCI).
Measures predictability of performance from marks variance and pattern stability.
"""
import numpy as np
from typing import List, Dict, Any


def _to_series(records: List[Dict[str, Any]]) -> np.ndarray:
    if not records:
        return np.array([])
    values = []
    for r in records:
        m = float(r.get("marks_obtained", 0))
        max_m = float(r.get("max_marks") or 100)
        values.append(m / max_m if max_m else m / 100)
    return np.array(values)


def compute_pci_score(series: np.ndarray) -> float:
    """Predictability: inverse of normalized variance. Higher = more predictable."""
    if len(series) < 2:
        return 0.5
    std = np.std(series)
    # normalize to 0-1: 0 std -> 1, high std -> 0
    pci = 1.0 / (1.0 + std * 2)
    return float(np.clip(pci, 0, 1))


def classify_volatility(pci_score: float) -> str:
    """Map PCI to volatility class."""
    if pci_score >= 0.7:
        return "Stable"
    if pci_score >= 0.4:
        return "Moderately Volatile"
    return "Highly Volatile"


def run_pci(records: List[Dict[str, Any]]) -> Dict[str, Any]:
    series = _to_series(records)
    if len(series) == 0:
        return {"pci_score": 0.5, "volatility_class": "Moderately Volatile", "risk_flags": []}
    pci = compute_pci_score(series)
    risk_flags = []
    if len(series) >= 2 and series[-1] < series[-2] and (series[-2] - series[-1]) > 0.15:
        risk_flags.append("recent_drop")
    if pci < 0.4:
        risk_flags.append("high_volatility")
    return {
        "pci_score": pci,
        "volatility_class": classify_volatility(pci),
        "risk_flags": risk_flags,
    }
