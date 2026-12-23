import type { Metadata } from "next";
import { Inter, Pixelify_Sans } from "next/font/google";
import StarBackground from "@/custom_components/StarBackground";
import ThemeScript from "@/custom_components/ThemeScript";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

// The pixel font for the GameVault name and big titles
const pixelify = Pixelify_Sans({
  subsets: ["latin"],
  variable: "--font-pixelify",
});

export const metadata: Metadata = {
  title: "GameVault",
  description: "GameVault digital game store",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${inter.className} ${inter.variable} ${pixelify.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <StarBackground />
        {children}
      </body>
    </html>
  );
}
