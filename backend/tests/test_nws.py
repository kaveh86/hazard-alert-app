from app.sources.nws import alert_type, parse_alert

FAKE_FEATURE = {
    "properties": {
        "id": "urn:test:1",
        "event": "Flood Watch",
        "severity": "Severe",
        "areaDesc": "Orange County Coastal",
        "sent": "2026-12-29T10:24:00-08:00",
        "ends": "2027-01-02T08:00:00-08:00",
        "expires": "2026-12-30T10:00:00-08:00",
    }
}


def test_alert_type_sorts_names_into_buttons():
    assert alert_type("Tsunami Warning") == "tsunami"
    assert alert_type("Flash Flood Warning") == "flood"
    assert alert_type("Red Flag Warning") == "fire"
    assert alert_type("Wind Advisory") == "storm"


def test_parse_alert_keeps_type_severity_area_and_end():
    alert = parse_alert(FAKE_FEATURE, 33.57, -117.73)
    assert alert["type"] == "flood"
    assert alert["severity"] == "Severe"
    assert alert["area"] == "Orange County Coastal"
    assert alert["ends"] > alert["time"]


def test_parse_alert_uses_expires_when_there_is_no_end():
    feature = {"properties": dict(FAKE_FEATURE["properties"], ends=None)}
    alert = parse_alert(feature, 33.57, -117.73)
    assert alert["ends"] is not None