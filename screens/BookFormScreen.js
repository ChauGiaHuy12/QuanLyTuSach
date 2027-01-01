import { useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { useBooks } from "../data/BookContext";
import { CATEGORIES, COLORS, STATUSES } from "../data/theme";

const FORM_CATEGORIES = CATEGORIES.filter((c) => c !== "Tất cả");
const FORM_STATUSES = STATUSES.filter((s) => s !== "Tất cả");

// Hàm hỗ trợ tạo ngày cách hôm nay N ngày (định dạng YYYY-MM-DD)
function addDaysFromToday(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function BookFormScreen({ route, navigation }) {
  const { books, addBook, updateBook } = useBooks();

  // Kiểm tra xem đang ở chế độ Sửa (có bookId) hay Thêm mới
  const bookId = route.params?.bookId;
  const existingBook = books.find((b) => b.id === bookId);

  // Khởi tạo state từ sách cũ (nếu Sửa) hoặc giá trị mặc định (nếu Thêm)
  const [title, setTitle] = useState(existingBook?.title || "");
  const [author, setAuthor] = useState(existingBook?.author || "");
  const [category, setCategory] = useState(
    existingBook?.category || FORM_CATEGORIES[0]
  );
  const [cover, setCover] = useState(existingBook?.cover || "");
  const [totalPages, setTotalPages] = useState(
    existingBook ? String(existingBook.totalPages) : ""
  );
  const [currentPage, setCurrentPage] = useState(
    existingBook ? String(existingBook.currentPage) : "0"
  );
  const [status, setStatus] = useState(existingBook?.status || "Chưa đọc");
  const [borrower, setBorrower] = useState(existingBook?.borrower || "");
  const [dueDate, setDueDate] = useState(existingBook?.dueDate || "");

  // Hàm báo lỗi gọn (chạy được trên cả Mobile & Web)
  const showMsg = (heading, message) => {
    if (Platform.OS === "web") {
      window.alert(`${heading}\n${message}`);
    } else {
      Alert.alert(heading, message);
    }
  };

  // 1. Chọn ảnh bìa từ Thư viện ảnh (expo-image-picker)
  const pickImageFromLibrary = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showMsg("Thiếu quyền truy cập", "Vui lòng cấp quyền Thư viện ảnh để chọn ảnh bìa.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [2, 3],
      quality: 0.7,
    });

    if (!result.canceled && result.assets?.length > 0) {
      setCover(result.assets[0].uri);
    }
  };

  // 2. Chụp ảnh bìa trực tiếp bằng Camera (expo-image-picker)
  const takePhotoWithCamera = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      showMsg("Thiếu quyền Camera", "Vui lòng cấp quyền Camera để chụp ảnh bìa sách.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [2, 3],
      quality: 0.7,
    });

    if (!result.canceled && result.assets?.length > 0) {
      setCover(result.assets[0].uri);
    }
  };

  // Khi bấm chọn trạng thái -> hỗ trợ cập nhật nhanh trang đọc
  const handleSelectStatus = (nextStatus) => {
    setStatus(nextStatus);
    if (nextStatus === "Đã đọc" && Number(totalPages) > 0) {
      setCurrentPage(String(Number(totalPages)));
    } else if (nextStatus === "Chưa đọc") {
      setCurrentPage("0");
    }
  };

  // 3. Kiểm tra dữ liệu (Validation) và Lưu
  const handleSave = () => {
    if (!title.trim()) {
      showMsg("Thiếu thông tin", "Vui lòng nhập tên sách.");
      return;
    }
    if (!author.trim()) {
      showMsg("Thiếu thông tin", "Vui lòng nhập tên tác giả.");
      return;
    }

    const total = parseInt(totalPages, 10);
    const current = parseInt(currentPage || "0", 10);

    if (isNaN(total) || total <= 0) {
      showMsg("Sai số trang", "Tổng số trang phải là số nguyên lớn hơn 0.");
      return;
    }
    if (isNaN(current) || current < 0 || current > total) {
      showMsg(
        "Sai trang đang đọc",
        `Trang đang đọc phải nằm trong khoảng từ 0 đến ${total}.`
      );
      return;
    }

    if (status === "Cho mượn") {
      if (!borrower.trim()) {
        showMsg("Thiếu người mượn", "Vui lòng nhập tên người mượn sách.");
        return;
      }
      if (dueDate.trim() && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate.trim())) {
        showMsg(
          "Sai định dạng ngày",
          "Ngày hẹn trả phải theo dạng YYYY-MM-DD (ví dụ: 2027-05-20)."
        );
        return;
      }
    }

    const payload = {
      title: title.trim(),
      author: author.trim(),
      category,
      cover,
      totalPages: total,
      currentPage: current,
      status,
      borrower: status === "Cho mượn" ? borrower.trim() : "",
      dueDate: status === "Cho mượn" ? dueDate.trim() : "",
    };

    if (existingBook) {
      updateBook(existingBook.id, payload);
    } else {
      addBook(payload);
    }

    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Khu vực Ảnh bìa (Camera / Thư viện) */}
        <View style={styles.coverSection}>
          {cover ? (
            <Image source={{ uri: cover }} style={styles.coverPreview} resizeMode="cover" />
          ) : (
            <View style={styles.coverEmpty}>
              <Ionicons name="image-outline" size={36} color={COLORS.subText} />
              <Text style={styles.coverEmptyText}>Chưa có ảnh bìa</Text>
            </View>
          )}

          <View style={styles.coverButtons}>
            <Pressable style={styles.photoBtn} onPress={pickImageFromLibrary}>
              <Ionicons name="images-outline" size={18} color="#FFF" />
              <Text style={styles.photoBtnText}>Thư viện</Text>
            </Pressable>

            <Pressable style={styles.cameraBtn} onPress={takePhotoWithCamera}>
              <Ionicons name="camera-outline" size={18} color="#FFF" />
              <Text style={styles.photoBtnText}>Chụp ảnh</Text>
            </Pressable>

            {cover ? (
              <Pressable style={styles.removePhotoBtn} onPress={() => setCover("")}>
                <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
              </Pressable>
            ) : null}
          </View>
        </View>

        {/* Tên sách */}
        <Text style={styles.label}>Tên sách *</Text>
        <TextInput
          style={styles.input}
          placeholder="Ví dụ: Nhà Giả Kim"
          placeholderTextColor={COLORS.subText}
          value={title}
          onChangeText={setTitle}
        />

        {/* Tác giả */}
        <Text style={styles.label}>Tác giả *</Text>
        <TextInput
          style={styles.input}
          placeholder="Ví dụ: Paulo Coelho"
          placeholderTextColor={COLORS.subText}
          value={author}
          onChangeText={setAuthor}
        />

        {/* Thể loại */}
        <Text style={styles.label}>Thể loại</Text>
        <View style={styles.chipWrap}>
          {FORM_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <Pressable
                key={cat}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setCategory(cat)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Số trang */}
        <View style={styles.row}>
          <View style={styles.flex}>
            <Text style={styles.label}>Tổng số trang *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ví dụ: 300"
              placeholderTextColor={COLORS.subText}
              keyboardType="numeric"
              value={totalPages}
              onChangeText={setTotalPages}
            />
          </View>
          <View style={styles.flex}>
            <Text style={styles.label}>Trang đang đọc</Text>
            <TextInput
              style={styles.input}
              placeholder="0"
              placeholderTextColor={COLORS.subText}
              keyboardType="numeric"
              value={currentPage}
              onChangeText={setCurrentPage}
            />
          </View>
        </View>

        {/* Trạng thái */}
        <Text style={styles.label}>Trạng thái</Text>
        <View style={styles.chipWrap}>
          {FORM_STATUSES.map((st) => {
            const active = status === st;
            return (
              <Pressable
                key={st}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => handleSelectStatus(st)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {st}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Chỉ hiện khu vực Người mượn khi chọn trạng thái "Cho mượn" */}
        {status === "Cho mượn" && (
          <View style={styles.loanBox}>
            <Text style={styles.loanTitle}>Thông tin cho mượn</Text>

            <Text style={styles.label}>Tên người mượn *</Text>
            <TextInput
              style={styles.input}
              placeholder="Nhập tên bạn bè mượn sách..."
              placeholderTextColor={COLORS.subText}
              value={borrower}
              onChangeText={setBorrower}
            />

            <Text style={styles.label}>Ngày hẹn trả (YYYY-MM-DD)</Text>
            <TextInput
              style={styles.input}
              placeholder="Ví dụ: 2027-05-20"
              placeholderTextColor={COLORS.subText}
              value={dueDate}
              onChangeText={setDueDate}
            />

            {/* Nút chọn nhanh hạn trả tiện khi demo */}
            <View style={styles.quickDateRow}>
              <Pressable
                style={styles.quickDateBtn}
                onPress={() => setDueDate(addDaysFromToday(7))}
              >
                <Text style={styles.quickDateText}>+7 ngày</Text>
              </Pressable>
              <Pressable
                style={styles.quickDateBtn}
                onPress={() => setDueDate(addDaysFromToday(14))}
              >
                <Text style={styles.quickDateText}>+14 ngày</Text>
              </Pressable>
              <Pressable
                style={styles.quickDateBtn}
                onPress={() => setDueDate(addDaysFromToday(-3))}
              >
                <Text style={[styles.quickDateText, { color: COLORS.danger }]}>
                  Test quá hạn
                </Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Nút Lưu */}
        <Pressable style={styles.saveBtn} onPress={handleSave}>
          <Ionicons name="checkmark-circle-outline" size={20} color="#FFF" />
          <Text style={styles.saveBtnText}>
            {existingBook ? "Lưu thay đổi" : "Thêm sách vào tủ"}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.bg },
  scrollContent: {
    padding: 16,
    gap: 10,
    paddingBottom: 40,
  },
  coverSection: {
    alignItems: "center",
    backgroundColor: COLORS.card,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  coverPreview: {
    width: 110,
    height: 160,
    borderRadius: 10,
    backgroundColor: COLORS.border,
  },
  coverEmpty: {
    width: 110,
    height: 160,
    borderRadius: 10,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: COLORS.subText,
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  coverEmptyText: {
    fontSize: 12,
    color: COLORS.subText,
  },
  coverButtons: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
  },
  photoBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  cameraBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.header,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  photoBtnText: {
    color: "#FFF",
    fontWeight: "600",
    fontSize: 13,
  },
  removePhotoBtn: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: COLORS.danger + "18",
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.text,
    marginTop: 4,
  },
  input: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 14,
    color: COLORS.text,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: COLORS.card,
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
  },
  chipTextActive: {
    color: "#FFF",
    fontWeight: "600",
  },
  loanBox: {
    backgroundColor: COLORS.warning + "12",
    borderWidth: 1,
    borderColor: COLORS.warning + "50",
    borderRadius: 12,
    padding: 12,
    gap: 6,
    marginTop: 4,
  },
  loanTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: COLORS.warning,
  },
  quickDateRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
  },
  quickDateBtn: {
    backgroundColor: COLORS.card,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickDateText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.primary,
  },
  saveBtn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 14,
  },
  saveBtnText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
  },
});