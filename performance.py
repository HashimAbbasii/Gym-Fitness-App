"""Offline analysis of the visible portion of each completed cycle."""
import csv
from statistics import median


def measure(samples):
    if len(samples) < 5 or any(not row["signal"] for row in samples):
        return None
    times = [float(r["seconds"]) for r in samples]
    if any(not 0 < b-a <= .15 for a,b in zip(times,times[1:])):
        return None
    raw = [float(r["signal"]) for r in samples]
    angles = [median(raw[max(0,i-1):i+2]) for i in range(len(raw))]
    turn = angles.index(min(angles))
    if turn == 0 or turn == len(angles)-1:
        return None
    inward = angles[0]-angles[turn]
    outward = angles[-1]-angles[turn]
    if min(inward,outward) < 5:
        return None
    duration = times[-1]-times[0]
    return dict(seconds=round(duration,3), span_deg=round(max(angles)-min(angles),1),
                speed_deg_s=round((inward+outward)/duration,1),
                closing_deg_s=round(inward/(times[turn]-times[0]),1),
                opening_deg_s=round(outward/(times[-1]-times[turn]),1))


def breakdown(path, quality):
    if quality["estimated"]:
        return []
    with path.open(newline="") as f:
        rows = list(csv.DictReader(f))
    result = []
    cursor = 0
    for cycle in quality["cycles"]:
        if cycle["status"] != "complete":
            continue
        while cursor < len(rows) and float(rows[cursor]["seconds"]) < cycle["start"]:
            cursor += 1
        start = cursor
        while cursor < len(rows) and float(rows[cursor]["seconds"]) <= cycle["end"]:
            cursor += 1
        window = rows[start:cursor]
        result.append(dict(rep=len(result)+1, start=cycle["start"],
                           review=any(r["feedback"]=="review" for r in window),
                           metrics=measure(window)))
    return result
