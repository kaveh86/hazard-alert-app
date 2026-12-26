from fastapi import FastAPI

from app.sources.usgs import distance_km,fetch_earthquakes

app = FastAPI(title="Hazard Alert API")

@app.get("/health")
def health():
    return {"status":"ok"}

@app.get("/events")
def get_events(lat: float, lon: float, type: str = "all", radius_km: float | None = None):
    """Recent events near a point, newest first."""
    events = []
    if type in ("all", "earthquake"):
        events.extend(fetch_earthquakes())
    # storm, flood, fire and tsunami come from NWS in US-2

    for event in events:
        event["distance_km"] = round(distance_km(lat, lon, event["lat"], event["lon"]), 1)

    if radius_km is not None:
        events = [e for e in events if e["distance_km"] <= radius_km]

    events.sort(key=lambda e: e["time"], reverse=True)
    return {"count": len(events), "events": events}