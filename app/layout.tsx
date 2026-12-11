import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import { MessagesProvider } from "@/components/messages/MessagesContext";
import { MessagesPanel, MessagesPill } from "@/components/messages/MessagesPanel";
import { OG_IMAGES, SITE_URL } from "@/lib/site";
import { SearchProvider } from "@/components/search/SearchContext";
import { SearchPanel } from "@/components/search/SearchPanel";
import { getSearchIndex } from "@/content";

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "AF - Portfolio",
  description: "Something in between breaking and building things",
  openGraph: {
    siteName: "Arthur Faria",
    type: "website",
    images: OG_IMAGES,
  },
  twitter: { card: "summary" },
};

// `modal` is the post modal over the current page (see app/@modal).
export default function RootLayout({ children, modal }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className={`${roboto.variable} antialiased`}>
        <MessagesProvider>
          <SearchProvider items={getSearchIndex()}>
            {children}
            {modal}
            <MessagesPill />
            <MessagesPanel />
            <SearchPanel />
          </SearchProvider>
        </MessagesProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
