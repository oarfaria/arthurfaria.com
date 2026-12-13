import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import { MessagesProvider } from "@/components/messages/MessagesContext";
import { MessagesPanel, MessagesPill } from "@/components/messages/MessagesPanel";
import { OG_IMAGES, SITE_URL, TWITTER } from "@/lib/site";
import { SearchProvider } from "@/components/search/SearchContext";
import { SearchPanel } from "@/components/search/SearchPanel";
import { getSearchIndex, getUpdates } from "@/content";
import { UpdatesProvider } from "@/components/updates/UpdatesContext";
// import { UpdatesPanel } from "@/components/updates/UpdatesPanel";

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
  twitter: TWITTER,
};

// `modal` is the post modal over the current page (see app/@modal).
export default function RootLayout({ children, modal }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className={`${roboto.variable} antialiased`}>
        <MessagesProvider>
          <SearchProvider items={getSearchIndex()}>
            <UpdatesProvider items={getUpdates()}>
              {children}
              {modal}
              <MessagesPill />
              <MessagesPanel />
              {/* Off for now, with its nav entry in components/Sidebar.tsx. */}
              {/* <UpdatesPanel /> */}
              <SearchPanel />
            </UpdatesProvider>
          </SearchProvider>
        </MessagesProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
