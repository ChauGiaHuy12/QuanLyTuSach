import { Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS } from "../data/theme";

export default function BookDetailScreen({ route, navigation }) {
  const bookId = route.params?.bookId;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Chi tiết sách (ID: {bookId})</Text>
      <Pressable style={styles.btn} onPress={() => navigation.goBack()}>
        <Text style={styles.btnText}>Quay lại</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: COLORS.bg, gap: 12 },
  title: { fontSize: 18, fontWeight: "bold", color: COLORS.text },
  btn: { backgroundColor: COLORS.header, paddingHorizontal: 18, paddingVertical: 12, borderRadius: 10 },
  btnText: { color: "#FFF", fontWeight: "bold" },
});