import type { Metadata } from "next";
import { ShoppingAssistant } from "./shopping-assistant";

export const metadata: Metadata = {
  title: "مشاور خرید و راهنمای سایز",
  description: "مشاور خرید دارما؛ شروع گفتگو و راهنمای انتخاب سایز لباس زیر زنانه.",
  alternates: { canonical: "/assistant" },
  robots: { index: false, follow: true }
};

export default function AssistantPage() {
  return <ShoppingAssistant title={<h1 id="assistant-title">مشاور خرید و راهنمای سایز</h1>} />;
}
