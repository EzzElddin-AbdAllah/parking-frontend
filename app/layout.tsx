import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { WebSocketProvider } from "@/components/providers/WebSocketProvider";
import { StoreProvider } from "@/components/providers/StoreProvider";
import { MantineProvider } from "@/components/providers/MantineProvider";
import { ColorSchemeScript, mantineHtmlProps } from '@mantine/core';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Parking Reservation System",
  description: "Frontend application for the Parking Reservation System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" {...mantineHtmlProps}>
      <head>
        <ColorSchemeScript />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <MantineProvider>
          <QueryProvider>
            <WebSocketProvider>
              <StoreProvider>
                {children}
              </StoreProvider>
            </WebSocketProvider>
          </QueryProvider>
        </MantineProvider>
      </body>
    </html>
  );
}
