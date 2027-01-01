"""Reads recent earthquakes from the USGS GeoJSON feed."""
import math
from datetime import datetime, timedelta, timezone

import httpx

USGS_URL = "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_week.geojson"
USGS_SEARCH_URL = "https://earthquake.usgs.gov/fdsnws/event/1/query"

# A box around California: min lon, min lat, max lon, max lat
CA_BOX = (-124.5, 32.5, -114.0, 42.1)


def distance_km(lat1, lon1, lat2, lon2):
    """Distance between two points on Earth (haversine formula)."""
    r = 6371.0  # Earth's radius in km
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


def in_california(lat, lon):
    min_lon, min_lat, max_lon, max_lat = CA_BOX
    return min_lat <= lat <= max_lat and min_lon <= lon <= max_lon


def parse_feature(feature):
    """Turns one USGS feature into a simple dictionary."""
    props = feature["properties"]
    lon, lat, depth = feature["geometry"]["coordinates"]
    return {
        "id": feature["id"],
        "type": "earthquake",
        "magnitude": props["mag"],
        "place": props["place"],
        "time": props["time"],  # milliseconds since 1970
        "lat": lat,
        "lon": lon,
        "depth_km": depth,
        "url": props["url"],
    }


def fetch_earthquakes():
    """Downloads the feed and returns California quakes only."""
    response = httpx.get(USGS_URL, timeout=10)
    response.raise_for_status()  # stops with an error if USGS fails
    data = response.json()

    quakes = []
    for feature in data["features"]:
        quake = parse_feature(feature)
        if in_california(quake["lat"], quake["lon"]):
            quakes.append(quake)
    return quakes

def fetch_past_earthquakes(years=5, min_magnitude=4.0):
    """Searches USGS for stronger California quakes over the past few years."""
    start = datetime.now(timezone.utc) - timedelta(days=365 * years)
    min_lon, min_lat, max_lon, max_lat = CA_BOX
    params = {
        "format": "geojson",
        "starttime": start.strftime("%Y-%m-%d"),
        "minmagnitude": min_magnitude,
        "minlatitude": min_lat,
        "maxlatitude": max_lat,
        "minlongitude": min_lon,
        "maxlongitude": max_lon,
        "orderby": "time",
    }
    response = httpx.get(USGS_SEARCH_URL, params=params, timeout=20)
    response.raise_for_status()
    data = response.json()
    return [parse_feature(f) for f in data["features"]]