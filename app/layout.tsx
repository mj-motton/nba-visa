import type { Metadata } from "next";
import type { ReactNode } from "react";

import "@fontsource/barlow-condensed/600.css";
import "@fontsource/barlow-condensed/700.css";
import "@fontsource/barlow-condensed/800.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/700.css";

import "./globals.css";

export const metadata: Metadata = {
  title: "NBA Memory Quiz",
  description: "NBA-joukkueisiin liittyva muistivisa ja tulosnakyma."
};

type RootLayoutProps = {
  children: ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="fi">
      <body>{children}</body>
    </html>
  );
}
