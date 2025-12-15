import { Redirect } from "expo-router";

export default function Index() {
  // Temporarily redirect to Admin Dashboard
  return <Redirect href="./(teacher)/dashboard" />;
}
