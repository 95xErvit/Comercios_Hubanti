import type { Metadata } from "next";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Comercios Hubanti",
    template: "%s · Hubanti",
  },
  description:
    "Crea la página web de tu comercio sostenible sin conocimientos técnicos y muéstrala al mundo.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
