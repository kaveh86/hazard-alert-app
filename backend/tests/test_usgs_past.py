from datetime import datetime, timezone

from fastapi.testclient import TestClient

from app.main import app
from app.sources import usgs

client = TestClient(app)

FAKE_USGS = {
    "features": [
        {
            "id": "ci1",
            "properties": {
                "mag": 4.6,
                "place": "10 km N of Ridgecrest, CA",
                "time": 1700000000000,
                "url": "https://example.com/ci1",
            },
            "geometry": {"coordinates": [-117.6, 35.7, 8.0]},
        }
    ]
}


class FakeResponse:
    def __init__(self, data):
        self.data = data

    def raise_for_status(self):
        pass

    def json(self):
        return self.data


def test_fetch_past_earthquakes_asks_usgs_the_right_question(monkeypatch):
    seen = {}

    def fake_get(url, params=None, timeout=None):
        seen["url"] = url
        seen["params"] = params
        return FakeResponse(FAKE_USGS)

    monkeypatch.setattr(usgs.httpx, "get", fake_get)
    quakes = usgs.fetch_past_earthquakes()

    assert seen["url"] == usgs.USGS_SEARCH_URL
    assert seen["params"]["minmagnitude"] == 4.0
    start = datetime.strptime(seen["params"]["starttime"], "%Y-%m-%d").replace(tzinfo=timezone.utc)
    days_back = (datetime.now(timezone.utc) - start).days
    assert 1824 <= days_back <= 1826  # about 5 years
    assert quakes[0]["type"] == "earthquake"
    assert quakes[0]["magnitude"] == 4.6


def test_events_5y_uses_the_past_search(monkeypatch):
    def should_not_run():
        raise AssertionError("the weekly feed should not be used for 5y")

    monkeypatch.setattr("app.main.fetch_earthquakes", should_not_run)
    monkeypatch.setattr(
        "app.main.fetch_past_earthquakes",
        lambda: [usgs.parse_feature(f) for f in FAKE_USGS["features"]],
    )
    body = client.get("/events?lat=33.57&lon=-117.73&type=earthquake&period=5y").json()
    assert body["count"] == 1
    assert body["events"][0]["id"] == "ci1"


def test_events_bad_period_is_rejected():
    response = client.get("/events?lat=33.57&lon=-117.73&period=10y")
    assert response.status_code == 422