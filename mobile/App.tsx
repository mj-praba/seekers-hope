import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";

const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api/v1";

export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Seekers Hope</Text>
      <Text style={styles.subtitle}>Mobile scaffold is running.</Text>
      <Text style={styles.subtitle}>API base URL: {apiBaseUrl}</Text>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: "600",
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
  },
});
