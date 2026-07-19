import type { Metadata } from "next";
import "./globals.css";
import "./realtime.css";
import "./generator-note.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ||
      (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : "http://localhost:3000"),
  ),
  title: "Loka — Where Knowledge Becomes Reality",
  description: "AI-generated immersive lessons you can physically walk through.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
  openGraph: {
    title: "Loka — Where Knowledge Becomes Reality",
    description: "Step inside the human immune system in an immersive AI-generated lesson.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Loka immersive human immune-system lesson" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Loka — Where Knowledge Becomes Reality",
    description: "Step inside the human immune system in an immersive AI-generated lesson.",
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
