import type { Metadata } from "next";
import { Poppins, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "next-themes";

const poppins = Poppins({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BerKembang - Toko Online Tanaman Hias Asli Petani Bandung Barat",
  description: "Marketplace tanaman hias asli petani Bandung Barat. Temukan berbagai tanaman daun, tanaman berbunga, sukulen & kaktus, dan starter kit dengan kualitas terbaik.",
  keywords: ["tanaman hias", "marketplace", "petani bandung barat", "tanaman daun", "sukulen", "kaktus", "starter kit"],
  authors: [{ name: "BerKembang Team" }],
  icons: {
    icon: "/upload/logo-berkembang.png",
  },
  openGraph: {
    title: "BerKembang - Marketplace Tanaman Hias",
    description: "Toko online tanaman hias asli petani Bandung Barat",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${poppins.variable} ${geistMono.variable} font-sans antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
