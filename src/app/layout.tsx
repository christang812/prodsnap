import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "ProdSnap — AI Product Photography for E-Commerce Sellers",
  description:
    "Upload your product photos and instantly generate professional lifestyle scenes with AI. Perfect for Shopify, Etsy, and Amazon sellers.",
  keywords: [
    "AI product photography",
    "product photo generator",
    "e-commerce photos",
    "Shopify product images",
    "AI scene generator",
  ],
  openGraph: {
    title: "ProdSnap — AI Product Photography",
    description:
      "Transform your product photos with AI. Upload, choose a scene, and download professional-grade images.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">
        <Navbar />
        <ErrorBoundary>
          <main className="flex-1">{children}</main>
        </ErrorBoundary>
        <Footer />
        <Toaster richColors closeButton position="top-center" />
      </body>
    </html>
  );
}
