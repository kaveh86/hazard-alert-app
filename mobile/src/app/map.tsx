import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import MapView, { Marker, Polygon, Region } from "react-native-maps";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { API_URL } from "../constants/api";
import { HAZARD_COLORS, HAZARD_ICONS } from "../constants/hazards";

// Shown first, and kept when location is off (US-3).
const CALIFORNIA: Region = {
  latitude: 37.2,
  longitude: -119.5,
  latitudeDelta: 10,
  longitudeDelta: 10,
};

// Used for alerts when location is off (same as Home).
const HOME = { lat: 33.57, lon: -117.73 };

// Map layers: all on by default (US-3). Saved on the phone under this key.
const LAYERS = [
  { key: "earthquakes", label: "Earthquakes" },
  { key: "warnings", label: "Warnings" },
  { key: "flood", label: "Flood" },
];
const DEFAULT_LAYERS: Record<string, boolean> = { earthquakes: true, warnings: true, flood: true };
const LAYERS_KEY = "mapLayers";

// Time range for earthquakes. Alerts are always active ones only (US-3).
type Period = "now" | "5y";
const PERIODS: { key: Period; label: string }[] = [
  { key: "now", label: "Now" },
  { key: "5y", label: "Last 5 years" },
];

type Point = { lat: number; lon: number };

type MapEvent = {
  id: string;
  type: string;
  magnitude: number | null;
  place: string;
  lat: number;
  lon: number;
};

type FloodZone = {
  id: string;
  zone: string | null;
  points: Point[];
};

// Which layer an event belongs to.
function layerOf(e: MapEvent) {
  return e.type === "earthquake" ? "earthquakes" : "warnings";
}

// Bigger quakes get bigger badges; alerts get a large fixed size.
function badgeSize(e: MapEvent) {
  if (e.magnitude == null) return 36;
  return Math.max(22, Math.min(40, e.magnitude * 8));
}

// The visible area as "minLon,minLat,maxLon,maxLat" for the backend.
function toBbox(r: Region) {
  return [
    r.longitude - r.longitudeDelta / 2,
    r.latitude - r.latitudeDelta / 2,
    r.longitude + r.longitudeDelta / 2,
    r.latitude + r.latitudeDelta / 2,
  ]
    .map((v) => v.toFixed(4))
    .join(",");
}

export default function MapScreen() {
  const mapRef = useRef<MapView>(null);
  const regionRef = useRef<Region | null>(null);
  const floodRequest = useRef(0);
  const insets = useSafeAreaInsets();
  const [events, setEvents] = useState<MapEvent[]>([]);
  const [layers, setLayers] = useState(DEFAULT_LAYERS);
  const [point, setPoint] = useState<Point | null>(null);
  const [period, setPeriod] = useState<Period>("now");
  const [loading, setLoading] = useState(false);
  const [floodZones, setFloodZones] = useState<FloodZone[]>([]);
  const [floodZoomIn, setFloodZoomIn] = useState(false);

  // Load the last layer choices, if any were saved.
  useEffect(() => {
    AsyncStorage.getItem(LAYERS_KEY).then((saved) => {
      if (saved) setLayers({ ...DEFAULT_LAYERS, ...JSON.parse(saved) });
    });
  }, []);

  // Find the user once and center the map.
  useEffect(() => {
    async function locate() {
      let p = HOME;
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === "granted") {
        try {
          const pos = await Location.getCurrentPositionAsync({});
          p = { lat: pos.coords.latitude, lon: pos.coords.longitude };
          mapRef.current?.animateToRegion(
            { latitude: p.lat, longitude: p.lon, latitudeDelta: 0.12, longitudeDelta: 0.12 },
            800
          );
        } catch {
          // no position: keep California and use HOME
        }
      }
      setPoint(p);
    }
    locate();
  }, []);

  // Load events when we know the point, and again when the period changes.
  useEffect(() => {
    if (!point) return;
    let cancelled = false;

    async function loadEvents() {
      setLoading(true);
      try {
        const res = await fetch(
          `${API_URL}/events?lat=${point!.lat}&lon=${point!.lon}&type=all&period=${period}`
        );
        const data = await res.json();
        if (!cancelled) setEvents(data.events);
      } catch {
        // backend not running: the map still works, just with no points
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadEvents();

    return () => {
      cancelled = true;
    };
  }, [point, period]);

  // Flood zones for the visible area. Only the newest answer is used.
  async function loadFlood(r: Region) {
    const request = ++floodRequest.current;
    try {
      const res = await fetch(`${API_URL}/layers/flood?bbox=${toBbox(r)}`);
      const data = await res.json();
      if (request !== floodRequest.current) return;
      setFloodZones(data.zones);
      setFloodZoomIn(data.zoom_in);
    } catch {
      // FEMA or backend not reachable: keep what we have
    }
  }

  function onRegionChangeComplete(r: Region) {
    regionRef.current = r;
    if (layers.flood) loadFlood(r);
  }

  function toggle(key: string) {
    const next = { ...layers, [key]: !layers[key] };
    setLayers(next);
    AsyncStorage.setItem(LAYERS_KEY, JSON.stringify(next));
    if (key === "flood" && next.flood && regionRef.current) loadFlood(regionRef.current);
  }

  const visible = events.filter((e) => layers[layerOf(e)]);

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={CALIFORNIA}
        showsUserLocation
        onRegionChangeComplete={onRegionChangeComplete}
      >
        {layers.flood &&
          floodZones.map((z) => (
            <Polygon
              key={z.id}
              coordinates={z.points.map((p) => ({ latitude: p.lat, longitude: p.lon }))}
              fillColor="rgba(0, 122, 255, 0.18)"
              strokeColor="rgba(0, 122, 255, 0.6)"
              strokeWidth={1}
            />
          ))}

        {visible.map((e) => {
          const size = badgeSize(e);
          const color = HAZARD_COLORS[e.type] ?? "#8E8E93";
          const icon = (HAZARD_ICONS[e.type] ?? "alert") as keyof typeof Ionicons.glyphMap;
          return (
            <Marker
              key={e.id}
              coordinate={{ latitude: e.lat, longitude: e.lon }}
              title={e.magnitude != null ? `M ${e.magnitude}` : e.place}
              description={e.magnitude != null ? e.place : undefined}
              anchor={{ x: 0.5, y: 0.5 }}
            >
              <View
                style={[
                  styles.badge,
                  { backgroundColor: color, width: size, height: size, borderRadius: size / 2 },
                ]}
              >
                <Ionicons name={icon} size={size * 0.6} color="white" />
              </View>
            </Marker>
          );
        })}
      </MapView>

      <View style={[styles.pillRow, { top: insets.top + 8 }]}>
        {LAYERS.map((l) => {
          const on = layers[l.key];
          return (
            <Pressable
              key={l.key}
              onPress={() => toggle(l.key)}
              style={[styles.pill, on && styles.pillOn]}
            >
              <Text style={[styles.pillText, on && styles.pillTextOn]}>{l.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={[styles.periodRow, { top: insets.top + 56 }]}>
        <View style={styles.segment}>
          {PERIODS.map((p) => {
            const on = period === p.key;
            return (
              <Pressable
                key={p.key}
                onPress={() => setPeriod(p.key)}
                style={[styles.segmentItem, on && styles.segmentItemOn]}
              >
                <Text style={[styles.segmentText, on && styles.segmentTextOn]}>{p.label}</Text>
              </Pressable>
            );
          })}
        </View>
        {loading && <ActivityIndicator style={styles.spinner} />}
      </View>

      {layers.flood && floodZoomIn && (
        <View style={[styles.hint, { top: insets.top + 100 }]}>
          <Text style={styles.hintText}>Zoom in to see flood zones</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  badge: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "white",
    shadowColor: "black",
    shadowOpacity: 0.3,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
  },
  pillRow: { position: "absolute", left: 16, flexDirection: "row", gap: 8 },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "white",
    shadowColor: "black",
    shadowOpacity: 0.15,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
  },
  pillOn: { backgroundColor: "#007AFF" },
  pillText: { fontSize: 15, color: "#3C3C43" },
  pillTextOn: { color: "white", fontWeight: "600" },
  periodRow: { position: "absolute", left: 16, flexDirection: "row", alignItems: "center" },
  segment: {
    flexDirection: "row",
    backgroundColor: "#E5E5EA",
    borderRadius: 9,
    padding: 2,
  },
  segmentItem: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 7 },
  segmentItemOn: {
    backgroundColor: "white",
    shadowColor: "black",
    shadowOpacity: 0.12,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
  },
  segmentText: { fontSize: 14, color: "#3C3C43" },
  segmentTextOn: { fontWeight: "600", color: "black" },
  spinner: { marginLeft: 10 },
  hint: {
    position: "absolute",
    left: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
  },
  hintText: { color: "white", fontSize: 13 },
});