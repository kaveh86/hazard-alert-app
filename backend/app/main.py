import time
from typing import Literal
from fastapi import FastAPI, HTTPException

from app.sources.nws import fetch_alerts
from app.sources.usgs import distance_km, fetch_earthquakes, fetch_past_earthquakes
from app.sources.fema import box_too_big, fetch_flood_zones, parse_bbox

app = FastAPI(title="Hazard Alert API")

ALERT_TYPES = ("storm", "flood", "fire", "tsunami")


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/events")
def get_events(
    lat: float,
    lon: float,
    type: str = "all",
    radius_km: float | None = None,
    period: Literal["now", "5y"] = "now",
):
    """Events and active alerts near a point, newest first."""
    events = []
    if type in ("all", "earthquake"):
        if period == "5y":
            events.extend(fetch_past_earthquakes())
        else:
            events.extend(fetch_earthquakes())
    if type == "all" or type in ALERT_TYPES:
        alerts = fetch_alerts(lat, lon)
        if type != "all":
            alerts = [a for a in alerts if a["type"] == type]
        events.extend(alerts)

    for event in events:
        event["distance_km"] = round(distance_km(lat, lon, event["lat"], event["lon"]), 1)

    if radius_km is not None:
        events = [e for e in events if e["distance_km"] <= radius_km]

    events.sort(key=lambda e: e["time"], reverse=True)
    return {"count": len(events), "checked_at": int(time.time() * 1000), "events": events}

@app.get("/layers/flood")
def get_flood_layer(bbox: str):
    """FEMA high-risk flood zones in the visible map area."""
    try:
        box = parse_bbox(bbox)
    except ValueError:
        raise HTTPException(status_code=400, detail="bbox must be minLon,minLat,maxLon,maxLat")
    if box_too_big(box):
        return {"zoom_in": True, "zones": []}
    return {"zoom_in": False, "zones": fetch_flood_zones(box)}