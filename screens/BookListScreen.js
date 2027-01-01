import { Pressable, StyleSheet, Text, View } from "react-native";
import { useBooks } from "../data/BookContext";
import { COLORS } from "../data/theme";

export default function BookListScreen({ navigation }) {
  const { books } = useBooks();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tủ sách hiện có: {books.length} cuốn</Text>
      {books[0] && (
        <Pressable
          style={styles.btn}
          onPress={() =>
            navigation.navigate("BookDetail", {
              bookId: books[0].id,
              title: books[0].title,
            })
          }
        >
          <Text style={styles.btnText}>Test mở Chi tiết: {books[0].title}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: COLORS.bg, gap: 12 },
  title: { fontSize: 18, fontWeight: "bold", color: COLORS.text },
  btn: { backgroundColor: COLORS.primary, paddingHorizontal: 18, paddingVertical: 12, borderRadius: 10 },
  btnText: { color: "#FFF", fontWeight: "bold" },
});