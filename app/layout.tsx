import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "ProStockFund | Market intelligence and trading", template: "%s | ProStockFund" },
  description: "A modern market intelligence and paper-trading workspace.",
  applicationName: "ProStockFund",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
