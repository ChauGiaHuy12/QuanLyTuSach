import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { BookProvider } from "./data/BookContext";
import MainTabs from "./navigation/MainTabs";

export default function App() {
  return (
    <SafeAreaProvider>
      <BookProvider>
        <NavigationContainer>
          <StatusBar style="light" />
          <MainTabs />
        </NavigationContainer>
      </BookProvider>
    </SafeAreaProvider>
  );
}