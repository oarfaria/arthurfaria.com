import type { Metadata, Viewport } from "next";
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
import { ThemeProvider } from "@/components/theme/ThemeContext";
import { BAR_COLOR, THEME_SCRIPT } from "@/lib/theme";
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

// The browser bar follows the theme. A theme picked in the More menu points
// both entries at its own color (components/theme/ThemeContext.tsx).
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: BAR_COLOR.light },
    { media: "(prefers-color-scheme: dark)", color: BAR_COLOR.dark },
  ],
};

// `modal` is the post modal over the current page (see app/@modal).
export default function RootLayout({ children, modal }: LayoutProps<"/">) {
  return (
    // `data-theme` is set by the inline script before React hydrates.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className={`${roboto.variable} antialiased`}>
        <ThemeProvider>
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
        </ThemeProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
