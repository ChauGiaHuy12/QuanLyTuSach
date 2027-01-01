import { useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useBooks } from "../data/BookContext";
import { COLORS, isOverdue } from "../data/theme";

export default function LoanScreen({ navigation }) {
  const { books, updateBook } = useBooks();

  const [filterMode, setFilterMode] = useState("all"); // "all" | "overdue"
  const [keyword, setKeyword] = useState("");

  // Danh sách tất cả sách đang cho mượn
  const loanBooks = books.filter((b) => b.status === "Cho mượn");
  const overdueCount = loanBooks.filter((b) => isOverdue(b)).length;

  // Derived State: lọc theo chế độ (Tất cả / Quá hạn) + từ khóa
  const displayedBooks = loanBooks.filter((item) => {
    const matchMode = filterMode === "all" || isOverdue(item);
    const q = keyword.trim().toLowerCase();
    const matchKeyword =
      !q ||
      item.title.toLowerCase().includes(q) ||
      (item.borrower || "").toLowerCase().includes(q);
    return matchMode && matchKeyword;
  });

  // Đánh dấu đã trả sách
  const handleMarkReturned = (book) => {
    const doReturn = () => {
      const nextStatus =
        book.currentPage >= book.totalPages
          ? "Đã đọc"
          : book.currentPage > 0
          ? "Đang đọc"
          : "Chưa đọc";

      updateBook(book.id, {
        status: nextStatus,
        borrower: "",
        dueDate: "",
      });
    };

    if (Platform.OS === "web") {
      if (window.confirm(`Xác nhận "${book.borrower}" đã trả sách "${book.title}"?`)) {
        doReturn();
      }
      return;
    }

    Alert.alert(
      "Xác nhận trả sách",
      `Đánh dấu "${book.borrower || "người mượn"}" đã trả cuốn "${book.title}"?`,
      [
        { text: "Hủy", style: "cancel" },
        { text: "Đã trả", onPress: doReturn },
      ]
    );
  };

  // Mở thẳng sang màn hình Chi tiết nằm trong BooksTab
  const handleOpenDetail = (book) => {
    navigation.navigate("BooksTab", {
      screen: "BookDetail",
      params: { bookId: book.id, title: book.title },
    });
  };

  const renderLoanCard = ({ item }) => {
    const overdue = isOverdue(item);

    return (
      <View style={[styles.card, overdue && styles.cardOverdue]}>
        <View style={styles.row}>
          {item.cover ? (
            <Image source={{ uri: item.cover }} style={styles.cover} resizeMode="cover" />
          ) : (
            <View style={styles.coverEmpty}>
              <Ionicons name="book-outline" size={24} color={COLORS.subText} />
            </View>
          )}

          <View style={styles.info}>
            <View style={styles.titleRow}>
              <Text style={styles.title} numberOfLines={2}>
                {item.title}
              </Text>
              {overdue && (
                <View style={styles.overdueBadge}>
                  <Text style={styles.overdueText}>Quá hạn</Text>
                </View>
              )}
            </View>

            <Text style={styles.meta}>
              Người mượn:{" "}
              <Text style={styles.bold}>{item.borrower || "Chưa ghi"}</Text>
            </Text>
            <Text style={[styles.meta, overdue && { color: COLORS.danger }]}>
              Hẹn trả: {item.dueDate || "Chưa đặt"}
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable
            style={styles.detailBtn}
            onPress={() => handleOpenDetail(item)}
          >
            <Text style={styles.detailBtnText}>Xem chi tiết</Text>
          </Pressable>
          <Pressable
            style={styles.returnBtn}
            onPress={() => handleMarkReturned(item)}
          >
            <Ionicons name="checkmark-circle-outline" size={16} color="#FFF" />
            <Text style={styles.returnBtnText}>Đã trả sách</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Thanh tìm kiếm & nút lọc Quá hạn */}
      <View style={styles.filterBox}>
        <View style={styles.searchRow}>
          <Ionicons name="search-outline" size={18} color={COLORS.subText} />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm theo tên người mượn hoặc tên sách..."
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

        <View style={styles.modeRow}>
          <Pressable
            style={[styles.modeBtn, filterMode === "all" && styles.modeBtnActive]}
            onPress={() => setFilterMode("all")}
          >
            <Text
              style={[
                styles.modeText,
                filterMode === "all" && styles.modeTextActive,
              ]}
            >
              Đang cho mượn ({loanBooks.length})
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.modeBtn,
              filterMode === "overdue" && styles.modeBtnDanger,
            ]}
            onPress={() => setFilterMode("overdue")}
          >
            <Text
              style={[
                styles.modeText,
                filterMode === "overdue" && styles.modeTextActive,
              ]}
            >
              Quá hạn ({overdueCount})
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Danh sách sách cho mượn */}
      <FlatList
        data={displayedBooks}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        renderItem={renderLoanCard}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="checkmark-done-circle-outline" size={48} color={COLORS.success} />
            <Text style={styles.emptyText}>
              {filterMode === "overdue"
                ? "Không có cuốn sách nào bị quá hạn!"
                : "Hiện không có sách nào đang cho mượn."}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  filterBox: {
    backgroundColor: COLORS.card,
    padding: 14,
    gap: 10,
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
  searchInput: { flex: 1, fontSize: 14, color: COLORS.text },
  modeRow: { flexDirection: "row", gap: 10 },
  modeBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modeBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  modeBtnDanger: {
    backgroundColor: COLORS.danger,
    borderColor: COLORS.danger,
  },
  modeText: { fontSize: 13, fontWeight: "600", color: COLORS.text },
  modeTextActive: { color: "#FFF" },
  listContent: { padding: 14, gap: 12, paddingBottom: 28 },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardOverdue: {
    borderColor: COLORS.danger + "80",
    backgroundColor: "#FEF2F2",
  },
  row: { flexDirection: "row", gap: 12 },
  cover: {
    width: 56,
    height: 82,
    borderRadius: 8,
    backgroundColor: COLORS.border,
  },
  coverEmpty: {
    width: 56,
    height: 82,
    borderRadius: 8,
    backgroundColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
  },
  info: { flex: 1, gap: 4 },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  title: { flex: 1, fontSize: 15, fontWeight: "bold", color: COLORS.text },
  overdueBadge: {
    backgroundColor: COLORS.danger,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  overdueText: { color: "#FFF", fontSize: 11, fontWeight: "bold" },
  meta: { fontSize: 13, color: COLORS.subText },
  bold: { fontWeight: "bold", color: COLORS.text },
  actions: { flexDirection: "row", gap: 10 },
    detailBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 9,
    borderRadius: 8,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  detailBtnText: { fontSize: 13, fontWeight: "600", color: COLORS.text },
  returnBtn: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    paddingVertical: 9,
    borderRadius: 8,
    backgroundColor: COLORS.success,
  },
  returnBtnText: { fontSize: 13, fontWeight: "bold", color: "#FFF" },
  emptyBox: { alignItems: "center", paddingVertical: 50, gap: 10 },
  emptyText: { fontSize: 15, color: COLORS.subText, textAlign: "center" },
});
