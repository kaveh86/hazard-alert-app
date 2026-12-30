from fastapi.testclient import TestClient

from app import main
from app.sources.usgs import distance_km

client = TestClient(main.app)

FAKE_QUAKES = [
    {"id": "old", "type": "earthquake", "magnitude": 1.0, "place": "Old quake",
     "time": 1000, "lat": 34.0, "lon": -118.0, "depth_km": 5.0, "url": "u1"},
    {"id": "new", "type": "earthquake", "magnitude": 2.0, "place": "New quake",
     "time": 2000, "lat": 33.6, "lon": -117.7, "depth_km": 3.0, "url": "u2"},
]

FAKE_ALERTS = [
    {"id": "flood1", "type": "flood", "magnitude": None, "place": "Flood Watch",
     "severity": "Severe", "area": "Orange County", "ends": 9000, "time": 3000,
     "lat": 33.57, "lon": -117.73, "url": "u3"},
]


def fake_quakes():
    return [dict(q) for q in FAKE_QUAKES]  # fresh copies each time


def fake_alerts(lat, lon):
    return [dict(a) for a in FAKE_ALERTS]


def no_alerts(lat, lon):
    return []


def use_fakes(monkeypatch, alerts=fake_alerts):
    """Swaps both real sources for fake ones, so no test reaches the internet."""
    monkeypatch.setattr(main, "fetch_earthquakes", fake_quakes)
    monkeypatch.setattr(main, "fetch_alerts", alerts)


def test_events_are_newest_first(monkeypatch):
    use_fakes(monkeypatch)
    response = client.get("/events", params={"lat": 33.57, "lon": -117.73, "type": "earthquake"})
    assert response.status_code == 200
    ids = [e["id"] for e in response.json()["events"]]
    assert ids == ["new", "old"]


def test_events_have_distance(monkeypatch):
    use_fakes(monkeypatch)
    events = client.get("/events", params={"lat": 33.57, "lon": -117.73}).json()["events"]
    assert all("distance_km" in e for e in events)


def test_all_has_quakes_and_alerts(monkeypatch):
    use_fakes(monkeypatch)
    data = client.get("/events", params={"lat": 33.57, "lon": -117.73}).json()
    assert data["count"] == 3
    assert data["events"][0]["id"] == "flood1"  # newest first


def test_flood_shows_only_flood_alerts(monkeypatch):
    use_fakes(monkeypatch)
    data = client.get("/events", params={"lat": 33.57, "lon": -117.73, "type": "flood"}).json()
    assert [e["id"] for e in data["events"]] == ["flood1"]


def test_storm_with_no_alerts_is_empty_and_has_check_time(monkeypatch):
    use_fakes(monkeypatch, alerts=no_alerts)
    data = client.get("/events", params={"lat": 33.57, "lon": -117.73, "type": "storm"}).json()
    assert data["count"] == 0
    assert data["checked_at"] > 0


def test_distance_los_angeles_to_san_francisco():
    d = distance_km(34.05, -118.24, 37.77, -122.42)
    assert 550 < d < 570  # about 559 km