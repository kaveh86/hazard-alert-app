import { useLocalSearchParams } from "expo-router";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

export default function EventScreen() {
  const p = useLocalSearchParams<{
    magnitude: string;
    place: string;
    time: string;
    distance_km: string;
    depth_km: string;
    url: string;
  }>();
  const date = new Date(Number(p.time));

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>M{Number(p.magnitude).toFixed(1)} earthquake</Text>
      <Text style={styles.place}>{p.place}</Text>

      <View style={styles.card}>
        <Row label="Time" value={date.toLocaleString()} />
        <Row label="Distance" value={`${p.distance_km} km from you`} />
        <Row label="Depth" value={`${Number(p.depth_km).toFixed(1)} km`} />
      </View>

      <Pressable style={styles.button} onPress={() => Linking.openURL(p.url)}>
        <Text style={styles.buttonText}>View on USGS</Text>
      </Pressable>

      <Text style={styles.note}>
        Source: U.S. Geological Survey. This app is not an official warning system.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#fff" },
  content: { padding: 16 },
  title: { fontSize: 28, fontWeight: "700" },
  place: { fontSize: 17, color: "#8E8E93", marginTop: 4, marginBottom: 16 },
  card: { backgroundColor: "#F2F2F7", borderRadius: 12, paddingHorizontal: 16 },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 12 },
  label: { fontSize: 17 },
  value: { fontSize: 17, color: "#8E8E93" },
  button: { marginTop: 20, backgroundColor: "#007AFF", borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  buttonText: { color: "#fff", fontSize: 17, fontWeight: "600" },
  note: { marginTop: 32, fontSize: 12, color: "#8E8E93", textAlign: "center" },
});