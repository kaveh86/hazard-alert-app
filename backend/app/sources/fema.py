"""Reads FEMA flood zones (National Flood Hazard Layer) for a small map area."""
import httpx

FEMA_URL = "https://hazards.fema.gov/arcgis/rest/services/public/NFHL/MapServer/28/query"

# Bigger boxes would send too many shapes, so the app must zoom in first.
MAX_BOX_DEG = 0.3


def parse_bbox(text):
    """Turns 'minLon,minLat,maxLon,maxLat' into four numbers."""
    parts = [float(p) for p in text.split(",")]
    if len(parts) != 4:
        raise ValueError("bbox needs 4 numbers")
    min_lon, min_lat, max_lon, max_lat = parts
    if min_lon >= max_lon or min_lat >= max_lat:
        raise ValueError("bbox min must be smaller than max")
    return min_lon, min_lat, max_lon, max_lat


def box_too_big(bbox):
    min_lon, min_lat, max_lon, max_lat = bbox
    return (max_lon - min_lon) > MAX_BOX_DEG or (max_lat - min_lat) > MAX_BOX_DEG


def outer_rings(geometry):
    """The outside edge of each shape. We skip holes for now."""
    if geometry["type"] == "Polygon":
        return [geometry["coordinates"][0]]
    if geometry["type"] == "MultiPolygon":
        return [polygon[0] for polygon in geometry["coordinates"]]
    return []


def parse_zones(data):
    """Turns FEMA's GeoJSON into simple zones with lat/lon points."""
    zones = []
    for i, feature in enumerate(data["features"]):
        props = feature["properties"]
        base_id = props.get("FLD_AR_ID") or str(i)
        for n, ring in enumerate(outer_rings(feature["geometry"])):
            zones.append({
                "id": f"{base_id}-{n}",
                "zone": props.get("FLD_ZONE"),
                "points": [{"lat": lat, "lon": lon} for lon, lat in ring],
            })
    return zones


def fetch_flood_zones(bbox):
    """High-risk flood zones (1% chance each year) inside the box."""
    params = {
        "geometry": ",".join(str(v) for v in bbox),
        "geometryType": "esriGeometryEnvelope",
        "inSR": 4326,
        "spatialRel": "esriSpatialRelIntersects",
        "where": "SFHA_TF = 'T'",
        "outFields": "FLD_AR_ID,FLD_ZONE",
        "returnGeometry": "true",
        "outSR": 4326,
        "maxAllowableOffset": 0.00005,
        "f": "geojson",
    }
    response = httpx.get(FEMA_URL, params=params, timeout=30)
    response.raise_for_status()
    return parse_zones(response.json())