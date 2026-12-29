import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ProStockFund | Trade with the discipline of a fund",
  description: "A clearer way to explore Indian markets, trading tools and partner opportunities with ProStockFund.",
  metadataBase: new URL("https://prostockfund.com"),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}