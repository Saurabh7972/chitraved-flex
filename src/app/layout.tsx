import type { Metadata } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chitraved Flex Printing | Printing Shop & Signage Studio in Ahilyanagar",
  description:
    "Best printing shop in Ahilyanagar / Ahmednagar for Star Flex, Digital & UV Printing, LED Backlight Boards, Vinyl, Acrylic Letters, Frosted Glass Film, Offset & Mementos.",
  keywords: [
    "Chitraved Flex Printing",
    "Flex Printing Ahilyanagar",
    "Printing Shop Ahmednagar",
    "LED Sign Board Ahilyanagar",
    "Vinyl Printing Chitale Road",
    "Acrylic Letters Ahmednagar",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-white text-[#161d1b] selection:bg-[#cde0d8] selection:text-[#161d1b]">
        {children}
      </body>
    </html>
  );
}
