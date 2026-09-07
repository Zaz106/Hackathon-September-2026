import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Emeris Cross-Campus Load-Shedding Planner",
  description: "Which Emeris campus is powered for my study window?",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
