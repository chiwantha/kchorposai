import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ToastContainer } from "react-toastify";
import WidthDisplay from "@/components/widthdisplay/WidthDisplay";
import LoginProvider from "@/context/LoginProvider";
import { CompanyData } from "@/constant/Company";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: {
    default: `${CompanyData?.name + ` | K-Chord` || `K-Chord Pos`}`,
    template: `${CompanyData?.name || `K-Chord Pos`} | %s`,
  },
  description: "K-Chord POS System",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <LoginProvider>{children}</LoginProvider>
        <ToastContainer />
        {/* <WidthDisplay /> */}
      </body>
    </html>
  );
}
