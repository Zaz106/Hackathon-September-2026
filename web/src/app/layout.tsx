import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Emeris Cross-Campus Load-Shedding Planner",
  description: "Which Emeris campus is powered for my study window?",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-950 text-slate-100">{children}</body>
    </html>
  );
}
