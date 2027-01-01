    import { Pressable, Text } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import BookListScreen from "../screens/BookListScreen";
import BookDetailScreen from "../screens/BookDetailScreen";
import BookFormScreen from "../screens/BookFormScreen";
import { COLORS } from "../data/theme";

const Stack = createNativeStackNavigator();

export default function BookStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.header },
        headerTintColor: "#FFFFFF",
        headerTitleStyle: { fontWeight: "bold" },
      }}
    >
      <Stack.Screen
        name="BookList"
        component={BookListScreen}
        options={({ navigation }) => ({
          title: "Tủ sách của tôi",
          headerRight: () => (
            <Pressable
              onPress={() => navigation.navigate("BookForm")}
              style={{
                backgroundColor: COLORS.primary,
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 8,
              }}
            >
              <Text style={{ color: "#FFFFFF", fontWeight: "bold" }}>+ Thêm</Text>
            </Pressable>
          ),
        })}
      />
      <Stack.Screen
        name="BookDetail"
        component={BookDetailScreen}
        options={({ route }) => ({
          title: route.params?.title || "Chi tiết sách",
        })}
      />
      <Stack.Screen
        name="BookForm"
        component={BookFormScreen}
        options={({ route }) => ({
          title: route.params?.bookId ? "Chỉnh sửa sách" : "Thêm sách mới",
        })}
      />
    </Stack.Navigator>
  );
}