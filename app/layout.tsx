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
import { ThemeProvider, ThemeScript } from "@/components/theme/ThemeContext";
import { BAR_COLOR } from "@/lib/theme";
// import { UpdatesPanel } from "@/components/updates/UpdatesPanel";

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "AF's thought wall",
  description: "Something in between breaking and building things",
  openGraph: {
    siteName: "Arthur Faria",
    type: "website",
    images: OG_IMAGES,
  },
  twitter: TWITTER,
};

// `modal` is the post modal over the current page (see app/@modal).
export default async function RootLayout({ children, modal }: LayoutProps<"/">) {
  const [searchIndex, updates] = await Promise.all([getSearchIndex(), getUpdates()]);
  return (
    // `data-theme` is set by the inline script before React hydrates.
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* The browser bar follows the theme. Rendered here rather than with
            `viewport.themeColor`: Next remounts those on every navigation,
            which would undo a theme picked in the More menu
            (components/theme/ThemeContext.tsx re-points them). */}
        <meta name="theme-color" media="(prefers-color-scheme: light)" content={BAR_COLOR.light} />
        <meta name="theme-color" media="(prefers-color-scheme: dark)" content={BAR_COLOR.dark} />
        <ThemeScript />
      </head>
      <body className={`${roboto.variable} antialiased`}>
        <ThemeProvider>
          <MessagesProvider>
            <SearchProvider items={searchIndex}>
              <UpdatesProvider items={updates}>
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
