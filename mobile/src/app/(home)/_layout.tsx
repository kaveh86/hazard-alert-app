import { Stack } from "expo-router";

export default function HomeLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="event" options={{ headerShown: true, title: "Event", headerBackTitle: "Home" }} />
      <Stack.Screen name="alert" options={{ headerShown: true, title: "Alert", headerBackTitle: "Home" }} />
    </Stack>
  );
}