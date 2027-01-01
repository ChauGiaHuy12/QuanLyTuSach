import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useBooks } from "../data/BookContext";
import { CATEGORIES, COLORS, isOverdue } from "../data/theme";

export default function StatsScreen() {
  const { books, resetMockData } = useBooks();

  // Thống kê theo trạng thái bằng .filter()
  const totalBooks = books.length;
  const readCount = books.filter((b) => b.status === "Đã đọc").length;
  const readingCount = books.filter((b) => b.status === "Đang đọc").length;
  const unreadCount = books.filter((b) => b.status === "Chưa đọc").length;
  const loanCount = books.filter((b) => b.status === "Cho mượn").length;
  const overdueCount = books.filter((b) => isOverdue(b)).length;

  // Tổng số trang đã đọc / tổng số trang & tổng trích dẫn bằng .reduce()
  const totalPagesRead = books.reduce(
    (sum, b) => sum + (Number(b.currentPage) || 0),
    0
  );
  const totalPagesAll = books.reduce(
    (sum, b) => sum + (Number(b.totalPages) || 0),
    0
  );
  const overallPercent =
    totalPagesAll > 0 ? Math.round((totalPagesRead / totalPagesAll) * 100) : 0;

  const totalQuotes = books.reduce(
    (sum, b) => sum + (b.quotes ? b.quotes.length : 0),
    0
  );

  // Thống kê số lượng sách theo từng thể loại
  const categoryStats = CATEGORIES.filter((c) => c !== "Tất cả")
    .map((cat) => ({
      name: cat,
      count: books.filter((b) => b.category === cat).length,
    }))
    .filter((c) => c.count > 0);

  // Khôi phục dữ liệu mẫu
  const handleReset = () => {
    if (Platform.OS === "web") {
      if (window.confirm("Khôi phục lại toàn bộ danh sách sách mẫu ban đầu?")) {
        resetMockData();
      }
      return;
    }
    Alert.alert(
      "Khôi phục dữ liệu mẫu",
      "Toàn bộ thay đổi hiện tại sẽ được thay bằng danh sách sách mẫu ban đầu?",
      [
        { text: "Hủy", style: "cancel" },
        { text: "Khôi phục", style: "destructive", onPress: resetMockData },
      ]
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Thẻ tổng quan */}
      <View style={styles.heroCard}>
        <Text style={styles.heroLabel}>TỔNG SỐ SÁCH TRONG TỦ</Text>
        <Text style={styles.heroNumber}>{totalBooks} cuốn</Text>
        <Text style={styles.heroSub}>
          Đã đọc {totalPagesRead.toLocaleString()} /{" "}
          {totalPagesAll.toLocaleString()} trang ({overallPercent}%) •{" "}
          {totalQuotes} trích dẫn hay
        </Text>
        <View style={styles.heroBarBg}>
          <View style={[styles.heroBarFill, { width: `${overallPercent}%` }]} />
        </View>
      </View>

      {/* Lưới 4 ô trạng thái (2 hàng x 2 cột) */}
      <View style={styles.gridRow}>
        <View style={styles.statCard}>
          <Text style={[styles.statNum, { color: COLORS.success }]}>
            {readCount}
          </Text>
          <Text style={styles.statLabel}>Đã đọc</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statNum, { color: COLORS.info }]}>
            {readingCount}
          </Text>
          <Text style={styles.statLabel}>Đang đọc</Text>
        </View>
      </View>

      <View style={styles.gridRow}>
        <View style={styles.statCard}>
          <Text style={[styles.statNum, { color: COLORS.subText }]}>
            {unreadCount}
          </Text>
          <Text style={styles.statLabel}>Chưa đọc</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statNum, { color: COLORS.warning }]}>
            {loanCount}
          </Text>
          <Text style={styles.statLabel}>
            Cho mượn {overdueCount > 0 ? `(${overdueCount} quá hạn)` : ""}
          </Text>
        </View>
      </View>

      {/* Biểu đồ thanh ngang theo Thể loại */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Phân bố theo thể loại</Text>
        {categoryStats.length > 0 ? (
          categoryStats.map((cat) => {
            const pct =
              totalBooks > 0 ? Math.round((cat.count / totalBooks) * 100) : 0;
            return (
              <View key={cat.name} style={styles.catRow}>
                <View style={styles.catHeader}>
                  <Text style={styles.catName}>{cat.name}</Text>
                  <Text style={styles.catCount}>
                    {cat.count} cuốn ({pct}%)
                  </Text>
                </View>
                <View style={styles.barBg}>
                  <View style={[styles.barFill, { width: `${pct}%` }]} />
                </View>
              </View>
            );
          })
        ) : (
          <Text style={styles.emptyText}>Chưa có dữ liệu sách.</Text>
        )}
      </View>

      {/* Thông tin đồ án sinh viên & nút Khôi phục mẫu */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Thông tin ứng dụng</Text>
        <Text style={styles.infoText}>Đề tài 29: Quản lý tủ sách cá nhân & cho mượn sách</Text>
        <Text style={styles.infoText}>Sinh viên: Châu Gia Huy • MSSV: 501250055</Text>
        <Text style={styles.infoText}>Công nghệ: React Native (Expo) + AsyncStorage</Text>

        <Pressable style={styles.resetBtn} onPress={handleReset}>
          <Ionicons name="refresh-outline" size={18} color={COLORS.primary} />
          <Text style={styles.resetBtnText}>Khôi phục dữ liệu mẫu</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
    paddingBottom: 32,
    backgroundColor: COLORS.bg,
  },
  heroCard: {
    backgroundColor: COLORS.header,
    borderRadius: 14,
    padding: 18,
    gap: 6,
  },
  heroLabel: {
    fontSize: 12,
    color: "#94A3B8",
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  heroNumber: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  heroSub: {
    fontSize: 13,
    color: "#CBD5E1",
  },
  heroBarBg: {
    height: 8,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 6,
    overflow: "hidden",
    marginTop: 6,
  },
  heroBarFill: {
    height: "100%",
    backgroundColor: COLORS.primary,
    borderRadius: 6,
  },
  gridRow: {
    flexDirection: "row",
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
  },
  statNum: {
    fontSize: 26,
    fontWeight: "bold",
  },
  statLabel: {
    fontSize: 13,
    color: COLORS.subText,
    textAlign: "center",
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.text,
  },
  catRow: {
    gap: 4,
  },
  catHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  catName: {
    fontSize: 14,
    fontWeight: "500",
    color: COLORS.text,
  },
  catCount: {
    fontSize: 13,
    color: COLORS.subText,
  },
  barBg: {
    height: 8,
    backgroundColor: COLORS.bg,
    borderRadius: 6,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    backgroundColor: COLORS.primary,
    borderRadius: 6,
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.subText,
  },
  infoText: {
    fontSize: 13,
    color: COLORS.subText,
  },
  resetBtn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.primary,
    marginTop: 4,
  },
  resetBtnText: {
    color: COLORS.primary,
    fontWeight: "bold",
    fontSize: 14,
  },
});