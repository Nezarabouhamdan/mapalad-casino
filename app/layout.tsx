import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

// سحب الخط بأوزان مختلفة عشان يعطينا مرونة في التصميم
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700", "900"],
});

export const metadata: Metadata = {
  title: "Mapalad Casino | Play & Win",
  description: "Premium Online Gaming Experience in the Philippines",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${poppins.className} bg-[#0b0f19] text-white antialiased selection:bg-yellow-500 selection:text-black`}
      >
        {children}
      </body>
    </html>
  );
}
