import type { Metadata } from "next";

// The owner's panel for saved items. Never indexed, always rendered per
// request (it reads the session cookie).
export const metadata: Metadata = {
  title: "Panel · arthurfaria.com",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-hide-messages-pill className="min-h-dvh bg-background text-foreground">
      {children}
    </div>
  );
}
