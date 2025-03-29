import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Drug Interaction Checker",
  description: "Check for potential harmful interactions between your medications",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
