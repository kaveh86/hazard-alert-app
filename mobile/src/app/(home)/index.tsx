import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, ScrollView, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { API_URL } from "../../constants/api";

// Aliso Viejo, until US-11 adds the phone's real location
const HOME = { lat: 33.57, lon: -117.73 };

const HAZARDS = [
  { key: "all", label: "All" },
  { key: "earthquake", label: "Earthquake" },
  { key: "storm", label: "Storm" },
  { key: "tsunami", label: "Tsunami" },
  { key: "flood", label: "Flood" },
  { key: "fire", label: "Fire" },
];

type HazardEvent = {
  id: string;
  type: string;
  magnitude: number | null;
  place: string;
  time: number;
  distance_km: number;
  url: string;
  depth_km: number;
  severity?: string;
  area?: string;
  ends?: number | null;
};

function timeAgo(ms: number) {
  const minutes = Math.round((Date.now() - ms) / 60000);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return `${Math.round(hours / 24)} d ago`;
}

function formatTime(ms: number) {
  return new Date(ms).toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" });
}

export default function HomeScreen() {
  const [selected, setSelected] = useState("all");
  const [events, setEvents] = useState<HazardEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [checkedAt, setCheckedAt] = useState<number | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const url = `${API_URL}/events?lat=${HOME.lat}&lon=${HOME.lon}&type=${selected}`;
    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        setEvents(data.events);
        setCheckedAt(data.checked_at);
      })
      .catch(() => setError("Couldn't load events. Is the backend running?"))
      .finally(() => setLoading(false));
  }, [selected]);

  const isAlertButton = ["storm", "tsunami", "flood", "fire"].includes(selected);
  const emptyText = isAlertButton
    ? `No active alerts for your area.\nLast checked ${checkedAt ? formatTime(checkedAt) : ""}`
    : "No recent events.";

  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.title}>Home</Text>
      <Text style={styles.subtitle}>Aliso Viejo, CA</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.buttonRow} contentContainerStyle={styles.buttonRowContent}>
        {HAZARDS.map((h) => (
          <Pressable
            key={h.key}
            onPress={() => setSelected(h.key)}
            style={[styles.button, selected === h.key && styles.buttonSelected]}
          >
            <Text style={[styles.buttonText, selected === h.key && styles.buttonTextSelected]}>{h.label}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {loading ? (
        <ActivityIndicator style={styles.spinner} />
      ) : error ? (
        <Text style={styles.message}>{error}</Text>
      ) : (
        <FlatList
          data={events}
          keyExtractor={(e) => e.id}
          ListEmptyComponent={<Text style={styles.message}>{emptyText}</Text>}
          renderItem={({ item }) =>
            item.type === "earthquake" ? (
              <Pressable
                style={styles.row}
                onPress={() =>
                  router.push({
                    pathname: "/event",
                    params: {
                      magnitude: String(item.magnitude),
                      place: item.place,
                      time: String(item.time),
                      distance_km: String(item.distance_km),
                      depth_km: String(item.depth_km),
                      url: item.url,
                    },
                  })
                }
              >
                <Text style={styles.rowTitle}>
                  M{item.magnitude?.toFixed(1)} · {item.place}
                </Text>
                <Text style={styles.rowDetail}>
                  {timeAgo(item.time)} · {item.distance_km} km away
                </Text>
              </Pressable>
            ) : (
              <Pressable
                style={styles.row}
                onPress={() =>
                  router.push({
                    pathname: "/alert",
                    params: {
                      place: item.place,
                      severity: item.severity ?? "",
                      area: item.area ?? "",
                      time: String(item.time),
                      ends: item.ends ? String(item.ends) : "",
                      url: item.url,
                    },
                  })
                }
              >
                <Text style={styles.rowTitle}>
                  {item.place} · {item.severity}
                </Text>
                <Text style={styles.rowDetail} numberOfLines={2}>
                  Until {item.ends ? formatTime(item.ends) : "further notice"} · {item.area}
                </Text>
              </Pressable>
            )
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#fff", paddingHorizontal: 16 },
  title: { fontSize: 34, fontWeight: "700", marginTop: 8 },
  subtitle: { fontSize: 15, color: "#8E8E93", marginBottom: 12 },
  buttonRow: { flexGrow: 0, flexShrink: 0, marginBottom: 12 },
  buttonRowContent: { gap: 8 },
  button: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 16, backgroundColor: "#F2F2F7" },
  buttonSelected: { backgroundColor: "#007AFF" },
  buttonText: { fontSize: 15, color: "#000" },
  buttonTextSelected: { color: "#fff", fontWeight: "600" },
  spinner: { marginTop: 24 },
  message: { marginTop: 24, textAlign: "center", color: "#8E8E93" },
  row: { paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: "#C6C6C8" },
  rowTitle: { fontSize: 17 },
  rowDetail: { fontSize: 14, color: "#8E8E93", marginTop: 2 },
});