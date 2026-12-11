import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-bold">Sorry, this page isn&apos;t available.</h1>
      <p className="max-w-sm text-sm text-white/60">
        The link you followed may be broken, or the post may have been removed.
      </p>
      <Link href="/" className="rounded-lg bg-[#0095f6] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1877f2]">
        Go back to arthurfaria.com
      </Link>
    </main>
  );
}
