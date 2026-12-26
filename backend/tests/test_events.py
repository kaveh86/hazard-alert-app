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


def fake_fetch():
    return [dict(q) for q in FAKE_QUAKES]  # fresh copies each time


def test_events_are_newest_first(monkeypatch):
    monkeypatch.setattr(main, "fetch_earthquakes", fake_fetch)
    response = client.get("/events", params={"lat": 33.57, "lon": -117.73, "type": "earthquake"})
    assert response.status_code == 200
    ids = [e["id"] for e in response.json()["events"]]
    assert ids == ["new", "old"]


def test_events_have_distance(monkeypatch):
    monkeypatch.setattr(main, "fetch_earthquakes", fake_fetch)
    events = client.get("/events", params={"lat": 33.57, "lon": -117.73}).json()["events"]
    assert all("distance_km" in e for e in events)


def test_storm_shows_no_earthquakes(monkeypatch):
    monkeypatch.setattr(main, "fetch_earthquakes", fake_fetch)
    data = client.get("/events", params={"lat": 33.57, "lon": -117.73, "type": "storm"}).json()
    assert data["count"] == 0


def test_distance_los_angeles_to_san_francisco():
    d = distance_km(34.05, -118.24, 37.77, -122.42)
    assert 550 < d < 570  # about 559 km