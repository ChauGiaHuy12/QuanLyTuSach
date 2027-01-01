import { Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS } from "../data/theme";

export default function BookFormScreen({ route, navigation }) {
  const isEdit = Boolean(route.params?.bookId);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{isEdit ? "Màn hình Sửa sách" : "Màn hình Thêm sách mới"}</Text>
      <Pressable style={styles.btn} onPress={() => navigation.goBack()}>
        <Text style={styles.btnText}>Đóng</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: COLORS.bg, gap: 12 },
  title: { fontSize: 18, fontWeight: "bold", color: COLORS.text },
  btn: { backgroundColor: COLORS.primary, paddingHorizontal: 18, paddingVertical: 12, borderRadius: 10 },
  btnText: { color: "#FFF", fontWeight: "bold" },
});