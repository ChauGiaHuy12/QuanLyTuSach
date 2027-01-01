import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  COLORS,
  calcProgress,
  getStatusColor,
  isOverdue,
} from "../data/theme";

export default function BookCard({ item, onPress, onDelete }) {
  const percent = calcProgress(item);
  const overdue = isOverdue(item);
  const statusColor = getStatusColor(item.status);

  return (
    <Pressable style={styles.card} onPress={() => onPress(item)}>
      {/* Ảnh bìa bên trái */}
      {item.cover ? (
        <Image source={{ uri: item.cover }} style={styles.cover} resizeMode="cover" />
      ) : (
        <View style={styles.coverPlaceholder}>
          <Ionicons name="book-outline" size={28} color={COLORS.subText} />
        </View>
      )}

      {/* Nội dung bên phải (flex: 1 để chữ không bao giờ tràn ra ngoài) */}
      <View style={styles.info}>
        <View style={styles.topRow}>
          <Text style={styles.title} numberOfLines={2}>
            {item.title}
          </Text>
          {onDelete && (
            <Pressable
              style={styles.deleteBtn}
              onPress={() => onDelete(item)}
              hitSlop={8}
            >
              <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
            </Pressable>
          )}
        </View>

        <Text style={styles.meta} numberOfLines={1}>
          {item.author} • {item.category}
        </Text>

        {/* Nhãn trạng thái + Cảnh báo quá hạn */}
        <View style={styles.badgeRow}>
          <View style={[styles.badge, { backgroundColor: statusColor + "20" }]}>
            <Text style={[styles.badgeText, { color: statusColor }]}>
              {item.status}
            </Text>
          </View>
          {overdue && (
            <View style={[styles.badge, { backgroundColor: COLORS.danger + "20" }]}>
              <Text style={[styles.badgeText, { color: COLORS.danger }]}>
                Quá hạn
              </Text>
            </View>
          )}
        </View>

        {/* Nếu đang cho mượn thì hiện người mượn & ngày hẹn trả */}
        {item.status === "Cho mượn" && item.borrower ? (
          <Text style={styles.borrowText} numberOfLines={1}>
            Mượn: {item.borrower} {item.dueDate ? `• Hạn: ${item.dueDate}` : ""}
          </Text>
        ) : null}

        {/* Thanh tiến độ đọc sách */}
        <View style={styles.progressRow}>
          <View style={styles.progressBg}>
            <View style={[styles.progressFill, { width: `${percent}%` }]} />
          </View>
          <Text style={styles.progressText}>
            {item.currentPage}/{item.totalPages} ({percent}%)
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cover: {
    width: 66,
    height: 96,
    borderRadius: 8,
    backgroundColor: COLORS.border,
  },
  coverPlaceholder: {
    width: 66,
    height: 96,
    borderRadius: 8,
    backgroundColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
  },
  info: {
    flex: 1,
    justifyContent: "space-between",
    gap: 4,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.text,
  },
  deleteBtn: {
    padding: 2,
  },
  meta: {
    fontSize: 13,
    color: COLORS.subText,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  borrowText: {
    fontSize: 12,
    color: COLORS.warning,
    fontWeight: "500",
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  progressBg: {
    flex: 1,
    height: 6,
    backgroundColor: COLORS.border,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: COLORS.primary,
    borderRadius: 4,
  },
  progressText: {
    fontSize: 11,
    color: COLORS.subText,
  },
});