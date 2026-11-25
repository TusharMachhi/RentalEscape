import Navbar from "../components/navs/Navbar";
import Footer from "../components/footer/Footer";
import { Nunito_Sans, Figtree } from "next/font/google";
import "./globals.css";

export const metadata = {
  title: "Escape rental / Home",
};

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const nunito = Nunito_Sans({
  subsets: ["latin"],
  variable: "--font-nunito",
});

const RootLayout = ({ children }) => {
  return (
    <>
      <html lang="en" className={`${nunito.variable} ${figtree.variable}`}>
        <body className="">
          <Navbar />
          <main>{children}</main>
          <Footer />
        </body>
      </html>
    </>
  );
};
export default RootLayout;
