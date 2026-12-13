import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Karier | PT EXEDY Manufacturing Indonesia",
  description: "Temukan peluang karier dan informasi rekrutmen PT EXEDY Manufacturing Indonesia.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
