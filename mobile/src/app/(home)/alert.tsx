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

export default function AlertScreen() {
  const p = useLocalSearchParams<{
    place: string;
    severity: string;
    area: string;
    time: string;
    ends: string;
    url: string;
  }>();
  const sent = new Date(Number(p.time)).toLocaleString();
  const ends = p.ends ? new Date(Number(p.ends)).toLocaleString() : "Until further notice";

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{p.place}</Text>
      <Text style={styles.severity}>{p.severity}</Text>

      <View style={styles.card}>
        <Row label="Issued" value={sent} />
        <Row label="Ends" value={ends} />
      </View>

      <Text style={styles.sectionTitle}>Area</Text>
      <Text style={styles.area}>{p.area}</Text>

      <Pressable style={styles.button} onPress={() => Linking.openURL(p.url)}>
        <Text style={styles.buttonText}>View on weather.gov</Text>
      </Pressable>

      <Text style={styles.note}>
        Source: National Weather Service. This app is not an official warning system.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#fff" },
  content: { padding: 16 },
  title: { fontSize: 28, fontWeight: "700" },
  severity: { fontSize: 17, color: "#FF3B30", marginTop: 4, marginBottom: 16 },
  card: { backgroundColor: "#F2F2F7", borderRadius: 12, paddingHorizontal: 16 },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 12 },
  label: { fontSize: 17 },
  value: { fontSize: 17, color: "#8E8E93" },
  sectionTitle: { fontSize: 20, fontWeight: "600", marginTop: 24, marginBottom: 8 },
  area: { fontSize: 15, color: "#3C3C43", lineHeight: 21 },
  button: { marginTop: 20, backgroundColor: "#007AFF", borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  buttonText: { color: "#fff", fontSize: 17, fontWeight: "600" },
  note: { marginTop: 32, fontSize: 12, color: "#8E8E93", textAlign: "center" },
});