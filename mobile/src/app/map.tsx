import * as Location from "expo-location";
import { useEffect, useRef } from "react";
import { StyleSheet, View } from "react-native";
import MapView, { Region } from "react-native-maps";

// Shown first, and kept when location is off (US-3).
const CALIFORNIA: Region = {
  latitude: 37.2,
  longitude: -119.5,
  latitudeDelta: 10,
  longitudeDelta: 10,
};

export default function MapScreen() {
  const mapRef = useRef<MapView>(null);

  useEffect(() => {
    async function centerOnMe() {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return; // location off: stay on California

      try {
        const pos = await Location.getCurrentPositionAsync({});
        mapRef.current?.animateToRegion(
          {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            latitudeDelta: 0.5,
            longitudeDelta: 0.5,
          },
          800
        );
      } catch {
        // could not get a position: stay on California
      }
    }
    centerOnMe();
  }, []);

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={CALIFORNIA}
        showsUserLocation
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});