// data/BookContext.js
import { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { MOCK_BOOKS } from "./mockData";

const STORAGE_KEY = "@tusach_books_v2";
const BookContext = createContext();

export function BookProvider({ children }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Đọc dữ liệu từ AsyncStorage 1 lần duy nhất khi mở app
  useEffect(() => {
    const loadBooks = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          setBooks(JSON.parse(raw));
        } else {
          // Mở app lần đầu: nạp bộ dữ liệu mẫu và lưu xuống máy
          setBooks(MOCK_BOOKS);
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_BOOKS));
        }
      } catch (e) {
        console.log("Lỗi đọc AsyncStorage:", e);
        setBooks(MOCK_BOOKS);
      } finally {
        setLoading(false);
      }
    };
    loadBooks();
  }, []);

  // Hàm lưu chung: cập nhật State + ghi xuống AsyncStorage (không ghi đè mảng rỗng lúc mới mở)
  const saveBooks = async (newList) => {
    setBooks(newList);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newList));
    } catch (e) {
      console.log("Lỗi lưu AsyncStorage:", e);
    }
  };

  // 1. Thêm sách mới (chèn lên đầu danh sách)
  const addBook = (bookData) => {
    const newBook = {
      ...bookData,
      id: String(Date.now()), // ID chuỗi duy nhất cho keyExtractor
      quotes: [],
    };
    saveBooks([newBook, ...books]);
  };

  // 2. Cập nhật thông tin sách (Sửa, đổi trạng thái, cập nhật trang đang đọc...)
  const updateBook = (id, updatedFields) => {
    const newList = books.map((item) =>
      item.id === id ? { ...item, ...updatedFields } : item
    );
    saveBooks(newList);
  };

  // 3. Xóa sách theo ID
  const deleteBook = (id) => {
    const newList = books.filter((item) => item.id !== id);
    saveBooks(newList);
  };

  // 4. Thêm trích dẫn hay vào 1 cuốn sách
  const addQuote = (bookId, content, page) => {
    const newQuote = {
      id: String(Date.now()),
      content: content.trim(),
      page: page.trim(),
    };
    const newList = books.map((item) =>
      item.id === bookId
        ? { ...item, quotes: [newQuote, ...(item.quotes || [])] }
        : item
    );
    saveBooks(newList);
  };

  // 5. Xóa 1 trích dẫn trong sách
  const deleteQuote = (bookId, quoteId) => {
    const newList = books.map((item) =>
      item.id === bookId
        ? { ...item, quotes: (item.quotes || []).filter((q) => q.id !== quoteId) }
        : item
    );
    saveBooks(newList);
  };

  // 6. Khôi phục dữ liệu mẫu (tiện khi kiểm thử)
  const resetMockData = () => {
    saveBooks(MOCK_BOOKS);
  };

  return (
    <BookContext.Provider
      value={{
        books,
        loading,
        addBook,
        updateBook,
        deleteBook,
        addQuote,
        deleteQuote,
        resetMockData,
      }}
    >
      {children}
    </BookContext.Provider>
  );
}

// Custom hook giúp các màn hình lấy dữ liệu gọn trong 1 dòng
export function useBooks() {
  return useContext(BookContext);
}