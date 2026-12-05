import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--vertex-inter" });
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--vertex-playfair",
});

export const metadata: Metadata = {
  title: "Vertex",
  description: "Search your learning in plain English and find the exact lessons across your Vertex courses.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable} antialiased`}>
      <body>
        <ClerkProvider>
          {children}
        </ClerkProvider>
      </body>
    </html>
  );
}
