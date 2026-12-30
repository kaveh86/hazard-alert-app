"""Reads active weather and tsunami alerts from the National Weather Service."""
from datetime import datetime

import httpx

NWS_URL = "https://api.weather.gov/alerts/active"
HEADERS = {"User-Agent": "hazard-alert-app (github.com/kaveh86/hazard-alert-app)"}


def alert_type(event_name):
    """Puts an NWS alert name into one of our hazard buttons."""
    name = event_name.lower()
    if "tsunami" in name:
        return "tsunami"
    if "flood" in name:
        return "flood"
    if "fire" in name or "red flag" in name:
        return "fire"
    return "storm"  # wind, rain, snow, heat and the rest


def to_ms(iso_text):
    """Turns a time like 2026-12-29T10:00:00-08:00 into milliseconds since 1970."""
    return int(datetime.fromisoformat(iso_text).timestamp() * 1000)


def parse_alert(feature, lat, lon):
    """Turns one NWS alert into a simple dictionary."""
    props = feature["properties"]
    ends = props.get("ends") or props.get("expires")  # some alerts have no end time
    return {
        "id": props["id"],
        "type": alert_type(props["event"]),
        "magnitude": None,
        "place": props["event"],
        "severity": props["severity"],
        "area": props["areaDesc"],
        "ends": to_ms(ends) if ends else None,
        "time": to_ms(props["sent"]),
        "lat": lat,
        "lon": lon,
        "url": f"https://forecast.weather.gov/MapClick.php?lat={lat}&lon={lon}",
    }


def fetch_alerts(lat, lon):
    """Downloads the active alerts for one point."""
    response = httpx.get(NWS_URL, params={"point": f"{lat},{lon}"}, headers=HEADERS, timeout=10)
    response.raise_for_status()
    data = response.json()
    return [parse_alert(f, lat, lon) for f in data["features"]]