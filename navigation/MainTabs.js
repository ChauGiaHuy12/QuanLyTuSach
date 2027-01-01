import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import BookStack from "./BookStack";
import LoanScreen from "../screens/LoanScreen";
import StatsScreen from "../screens/StatsScreen";
import { useBooks } from "../data/BookContext";
import { COLORS } from "../data/theme";

const Tab = createBottomTabNavigator();

const ICONS = {
  BooksTab: "book",
  LoanTab: "people",
  StatsTab: "bar-chart",
};

export default function MainTabs() {
  const { books } = useBooks();
  // Đếm số sách đang cho mượn để hiển thị badge đỏ trên Tab Cho mượn
  const loanCount = books.filter((b) => b.status === "Cho mượn").length;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.subText,
        headerStyle: { backgroundColor: COLORS.header },
        headerTintColor: "#FFFFFF",
        headerTitleStyle: { fontWeight: "bold" },
        tabBarIcon: ({ focused, color, size }) => {
          const iconName = ICONS[route.name] + (focused ? "" : "-outline");
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="BooksTab"
        component={BookStack}
        options={{ headerShown: false, title: "Tủ sách" }}
      />
      <Tab.Screen
        name="LoanTab"
        component={LoanScreen}
        options={{
          title: "Cho mượn",
          tabBarBadge: loanCount > 0 ? loanCount : undefined,
        }}
      />
      <Tab.Screen
        name="StatsTab"
        component={StatsScreen}
        options={{ title: "Thống kê" }}
      />
    </Tab.Navigator>
  );
}