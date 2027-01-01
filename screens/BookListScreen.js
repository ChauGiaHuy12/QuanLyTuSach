import { useState } from "react";
import {
  Alert,
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useBooks } from "../data/BookContext";
import { CATEGORIES, COLORS, STATUSES } from "../data/theme";
import BookCard from "../components/BookCard";

export default function BookListScreen({ navigation }) {
  const { books, deleteBook } = useBooks();

  // State bộ lọc (giữ nguyên mảng gốc books, KHÔNG ghi đè!)
  const [keyword, setKeyword] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("Tất cả");
  const [selectedCategory, setSelectedCategory] = useState("Tất cả");

  // Derived State: lọc đồng thời theo từ khóa, trạng thái và thể loại
  const filteredBooks = books.filter((item) => {
    const q = keyword.trim().toLowerCase();
    const matchKeyword =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.author.toLowerCase().includes(q);
    const matchStatus =
      selectedStatus === "Tất cả" || item.status === selectedStatus;
    const matchCategory =
      selectedCategory === "Tất cả" || item.category === selectedCategory;
    return matchKeyword && matchStatus && matchCategory;
  });

  // Mở màn hình Chi tiết kèm truyền tham số bookId & title
  const handleOpenDetail = (book) => {
    navigation.navigate("BookDetail", {
      bookId: book.id,
      title: book.title,
    });
  };

  // Xác nhận trước khi xóa (chạy được cả iOS/Android lẫn Web)
  const handleDelete = (book) => {
    if (Platform.OS === "web") {
      if (window.confirm(`Bạn có chắc muốn xóa "${book.title}"?`)) {
        deleteBook(book.id);
      }
      return;
    }
    Alert.alert("Xác nhận xóa", `Bạn có chắc muốn xóa "${book.title}"?`, [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: () => deleteBook(book.id),
      },
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Khu vực Tìm kiếm & Bộ lọc ghim phía trên FlatList */}
      <View style={styles.filterBox}>
        {/* Ô tìm kiếm */}
        <View style={styles.searchRow}>
          <Ionicons name="search-outline" size={18} color={COLORS.subText} />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm theo tên sách hoặc tác giả..."
            placeholderTextColor={COLORS.subText}
            value={keyword}
            onChangeText={setKeyword}
          />
          {keyword.length > 0 && (
            <Pressable onPress={() => setKeyword("")} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={COLORS.subText} />
            </Pressable>
          )}
        </View>

        {/* Hàng chip lọc Trạng thái */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {STATUSES.map((st) => {
            const active = selectedStatus === st;
            return (
              <Pressable
                key={st}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setSelectedStatus(st)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {st}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Hàng chip lọc Thể loại */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <Pressable
                key={cat}
                style={[styles.chipSmall, active && styles.chipSmallActive]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text
                  style={[
                    styles.chipSmallText,
                    active && styles.chipTextActive,
                  ]}
                >
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Text style={styles.countText}>
          Hiển thị {filteredBooks.length} / {books.length} cuốn sách
        </Text>
      </View>

      {/* Danh sách FlatList */}
      <FlatList
        data={filteredBooks}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <BookCard
            item={item}
            onPress={handleOpenDetail}
            onDelete={handleDelete}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="book-outline" size={44} color={COLORS.subText} />
            <Text style={styles.emptyText}>Không tìm thấy cuốn sách nào!</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  filterBox: {
    backgroundColor: COLORS.card,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 10,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.bg,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 42,
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
  },
  chipRow: {
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 13,
    color: COLORS.text,
    fontWeight: "500",
  },
  chipSmall: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipSmallActive: {
    backgroundColor: COLORS.header,
    borderColor: COLORS.header,
  },
  chipSmallText: {
    fontSize: 12,
    color: COLORS.subText,
    fontWeight: "500",
  },
  chipTextActive: {
    color: "#FFFFFF",
  },
  countText: {
    fontSize: 12,
    color: COLORS.subText,
  },
  listContent: {
    padding: 14,
    gap: 12,
    paddingBottom: 28,
  },
  emptyBox: {
    alignItems: "center",
    paddingVertical: 48,
    gap: 8,
  },
  emptyText: {
    fontSize: 15,
    color: COLORS.subText,
  },
});