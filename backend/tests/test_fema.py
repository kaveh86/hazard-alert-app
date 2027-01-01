import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.sources import fema

client = TestClient(app)

SMALL_BOX = "-117.75,33.55,-117.70,33.60"

# A fake FEMA answer: one Polygon and one MultiPolygon with two parts.
FAKE_FEMA = {
    "features": [
        {
            "properties": {"FLD_AR_ID": "X_1", "FLD_ZONE": "AE"},
            "geometry": {
                "type": "Polygon",
                "coordinates": [[[-117.7, 33.6], [-117.69, 33.6], [-117.69, 33.61], [-117.7, 33.6]]],
            },
        },
        {
            "properties": {"FLD_AR_ID": "X_2", "FLD_ZONE": "A"},
            "geometry": {
                "type": "MultiPolygon",
                "coordinates": [
                    [[[-117.8, 33.5], [-117.79, 33.5], [-117.8, 33.5]]],
                    [[[-117.6, 33.4], [-117.59, 33.4], [-117.6, 33.4]]],
                ],
            },
        },
    ]
}


def test_parse_bbox_good():
    assert fema.parse_bbox(SMALL_BOX) == (-117.75, 33.55, -117.70, 33.60)


@pytest.mark.parametrize("text", ["1,2,3", "a,b,c,d", "-117.70,33.60,-117.75,33.55"])
def test_parse_bbox_bad(text):
    with pytest.raises(ValueError):
        fema.parse_bbox(text)


def test_box_too_big():
    assert fema.box_too_big((-118.0, 33.0, -117.0, 34.0))
    assert not fema.box_too_big((-117.75, 33.55, -117.70, 33.60))


def test_parse_zones_flips_and_splits():
    zones = fema.parse_zones(FAKE_FEMA)
    assert [z["id"] for z in zones] == ["X_1-0", "X_2-0", "X_2-1"]
    assert zones[0]["zone"] == "AE"
    assert zones[0]["points"][0] == {"lat": 33.6, "lon": -117.7}


def test_flood_endpoint_big_box_asks_to_zoom_in(monkeypatch):
    def should_not_run(bbox):
        raise AssertionError("FEMA should not be called for a big box")

    monkeypatch.setattr("app.main.fetch_flood_zones", should_not_run)
    response = client.get("/layers/flood?bbox=-119,33,-117,35")
    assert response.status_code == 200
    assert response.json() == {"zoom_in": True, "zones": []}


def test_flood_endpoint_small_box(monkeypatch):
    monkeypatch.setattr("app.main.fetch_flood_zones", lambda bbox: fema.parse_zones(FAKE_FEMA))
    body = client.get(f"/layers/flood?bbox={SMALL_BOX}").json()
    assert body["zoom_in"] is False
    assert len(body["zones"]) == 3


def test_flood_endpoint_bad_bbox():
    response = client.get("/layers/flood?bbox=oops")
    assert response.status_code == 400