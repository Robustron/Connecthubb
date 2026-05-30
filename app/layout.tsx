import type { Metadata } from "next";
import "./globals.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export const metadata: Metadata = {
  title: "ConnectHub | Hyperlocal Service Marketplace & Civic Platform",
  description: "Connect with certified local service providers, request nearby services, and report community issues dynamically on an interactive map.",
  keywords: ["hyperlocal marketplace", "civic reporting", "pothole fix", "local plumbing", "local tutor", "community platform"],
  openGraph: {
    title: "ConnectHub - Hyperlocal Community Marketplace",
    description: "Get trusted local services and report municipal issues. Connect with neighbors and authorities.",
    type: "website",
    locale: "en_US",
    siteName: "ConnectHub",
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen flex flex-col justify-between">
        <div>
          <Navbar />
          <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
            {children}
          </main>
        </div>
        <Footer />
      </body>
    </html>
  );
}
