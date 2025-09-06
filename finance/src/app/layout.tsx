import type { Metadata } from "next";
import { Merriweather_Sans } from "next/font/google";
import NextTopLoader from "nextjs-toploader";
import { Toaster } from "sonner";
import "./globals.css";

const merriweather = Merriweather_Sans({
  weight: ["400", "700"],
  display: "swap",
  subsets: ["latin"],
  variable: "--font-merriweather",
});

export const metadata: Metadata = {
  title: process.env.NEXT_PUBLIC_SCHOOL_NAME,
  description: "Powered by Z1 Technologies",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${merriweather.className} antialiased`}>
        <NextTopLoader color="#3db166" />
        <Toaster
          position="top-center"
          richColors
          swipeDirections={["bottom", "left", "right", "top"]}
        />
        {children}
      </body>
    </html>
  );
}
