import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Loka — Every Lesson Is a World",
  description: "Step inside an immersive journey through the science of black holes.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
  openGraph: {
    title: "Loka — Every Lesson Is a World",
    description: "Step inside an immersive journey through the science of black holes.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Loka black hole immersive lesson" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Loka — Every Lesson Is a World",
    description: "Step inside an immersive journey through the science of black holes.",
    images: ["/og.png"],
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
