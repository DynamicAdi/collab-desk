import {Inter, DM_Sans} from "next/font/google";

export const inter = Inter({
    subsets: ["latin"],
    variable: "--font-inter",
    weight: ["300", "400", "500", "600", "700", "800", "900"]
});

export const dm = DM_Sans({
    subsets: ["latin"],
    variable: "--font-dm-sans",
    weight: ["300", "400", "500", "600", "700", "800", "900"]
});

import localFont from "next/font/local";

export const local = localFont({
  src: [
    {
      path: "./thin.otf",
      weight: "300",
      style: "normal",
    },
    {
      path: "./Black.otf",
      weight: "800",
      style: "normal",
    },
  ],
  variable: "--font-mokv",
  display: "swap",
});