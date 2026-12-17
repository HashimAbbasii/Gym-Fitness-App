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


def trend(quality, reps, deliberate=False):
    """Experimental within-set comparison. Never infer fatigue from tempo alone."""
    def skip(reason):
        return {"status":"unknown","reason":reason}
    if deliberate:
        return skip("intentional_tempo")
    if quality["estimated"] or quality["angle_coverage"] < .9 or quality["tracking_gaps"]:
        return skip("tracking")
    if len(reps)<5:
        return skip("need_five_complete_reps")
    if any(not r["metrics"] for r in reps):
        return skip("incomplete_signal")
    if any(r["review"] for r in reps) or quality["partial"]:
        return skip("inconsistent_movement")
    data=[r["metrics"] for r in reps]
    baseline=median(m["speed_deg_s"] for m in data[:3])
    span=median(m["span_deg"] for m in data[:3])
    if baseline<=0 or span<=0 or any(abs(m["span_deg"]/span-1)>.20 for m in data):
        return skip("range_changed")
    tail=[m["speed_deg_s"] for m in data[-2:]]
    status="possible_fatigue" if max(tail)<=.85*baseline else "no_sustained_slowdown"
    return dict(status=status,baseline_deg_s=baseline,last_two_deg_s=tail,
                slowdown_pct=round(100*(1-median(tail)/baseline),1))
