import "./globals.css";
import Providers from "./providers.js";

export const metadata = {
  title: "EscapeRental Host",
  description: "Manage your EscapeRental listings and reservations.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
