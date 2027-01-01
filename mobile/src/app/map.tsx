import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import MapView, { Marker, Region } from "react-native-maps";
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

// Map layers: both on by default (US-3). Saved on the phone under this key.
const LAYERS = [
  { key: "earthquakes", label: "Earthquakes" },
  { key: "warnings", label: "Warnings" },
];
const DEFAULT_LAYERS: Record<string, boolean> = { earthquakes: true, warnings: true };
const LAYERS_KEY = "mapLayers";

type MapEvent = {
  id: string;
  type: string;
  magnitude: number | null;
  place: string;
  lat: number;
  lon: number;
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

export default function MapScreen() {
  const mapRef = useRef<MapView>(null);
  const insets = useSafeAreaInsets();
  const [events, setEvents] = useState<MapEvent[]>([]);
  const [layers, setLayers] = useState(DEFAULT_LAYERS);

  // Load the last layer choices, if any were saved.
  useEffect(() => {
    AsyncStorage.getItem(LAYERS_KEY).then((saved) => {
      if (saved) setLayers({ ...DEFAULT_LAYERS, ...JSON.parse(saved) });
    });
  }, []);

  // Find the user, center the map, then load events.
  useEffect(() => {
    async function load() {
      let point = HOME;

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === "granted") {
        try {
          const pos = await Location.getCurrentPositionAsync({});
          point = { lat: pos.coords.latitude, lon: pos.coords.longitude };
          mapRef.current?.animateToRegion(
            { latitude: point.lat, longitude: point.lon, latitudeDelta: 0.5, longitudeDelta: 0.5 },
            800
          );
        } catch {
          // no position: keep California and use HOME
        }
      }

      try {
        const res = await fetch(`${API_URL}/events?lat=${point.lat}&lon=${point.lon}&type=all`);
        const data = await res.json();
        setEvents(data.events);
      } catch {
        // backend not running: the map still works, just with no points
      }
    }
    load();
  }, []);

  function toggle(key: string) {
    const next = { ...layers, [key]: !layers[key] };
    setLayers(next);
    AsyncStorage.setItem(LAYERS_KEY, JSON.stringify(next));
  }

  const visible = events.filter((e) => layers[layerOf(e)]);

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={CALIFORNIA}
        showsUserLocation
      >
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
});