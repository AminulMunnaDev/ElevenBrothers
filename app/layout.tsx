import type { Metadata } from "next";
import { Geist, Geist_Mono, Oswald } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";
import AppProviders from "./components/AppProviders";
import TacticalDock from "./components/TacticalDock";
import StadiumBackground from "./components/StadiumBackground";

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin"],
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "11 Brothers FC",
  description: "Official site of 11 Brothers FC — Mohammadpur Zone",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${oswald.variable} dark antialiased`}
    >
      <body className="min-h-screen flex flex-col bg-brand-cobalt-deep text-brand-snow">
        <AppProviders>
          <StadiumBackground />
          <div className="relative z-10 flex min-h-screen flex-col">
            <Navbar />
            <div className="flex-1 pb-20 md:pb-0">{children}</div>
          </div>
          <TacticalDock />
        </AppProviders>
      </body>
    </html>
  );
}
