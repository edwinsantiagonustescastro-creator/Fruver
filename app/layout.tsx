import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fruver",
  description: "Catálogo de frutas y verduras",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
