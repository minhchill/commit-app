import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "commit. — your glow-up, documented.",
  description: "A personal commitment board for tracking your habits and challenges.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col antialiased">{children}</body>
    </html>
  );
}
