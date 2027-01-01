import { StyleSheet, Text, View } from "react-native";
import { COLORS } from "../data/theme";

export default function StatsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Màn hình Thống kê tủ sách</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: COLORS.bg },
  title: { fontSize: 18, fontWeight: "bold", color: COLORS.text },
});