import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font",
  display: "swap",
});

const title = "Varun Rana, software engineer";
const description =
  "Varun Rana is a software engineer in Bengaluru who builds AI services. Experience, projects and contact details.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "profile" },
};

export const viewport: Viewport = { themeColor: "#6a28cf" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={bricolage.variable} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
