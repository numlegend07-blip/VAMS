import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import "./fonts.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "VAMS — Valve Alert & Maintenance System",
  description: "ระบบบริหารจัดการ Control Valve การประปาส่วนภูมิภาค เขต 10",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="th"
      suppressHydrationWarning
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
