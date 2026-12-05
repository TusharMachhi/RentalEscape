import "./globals.css";
import Providers from "./providers.js";
import { Figtree, Nunito_Sans } from "next/font/google";

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const nunito = Nunito_Sans({
  subsets: ["latin"],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata = {
  title: "EscapeRental Host",
  description: "Manage your EscapeRental listings and reservations.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${nunito.variable} ${figtree.variable} ${figtree.className}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
