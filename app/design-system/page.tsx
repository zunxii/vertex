import type { Metadata } from "next";
import { DesignSystem } from "./dashboard";

export const metadata: Metadata = {
  title: "Vertex Design System",
  description: "A unified design language for the Vertex learning platform.",
};

export default function DesignSystemPage() {
  return <DesignSystem />;
}
