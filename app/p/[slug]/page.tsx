import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MobileNav, Sidebar } from "@/components/Sidebar";
import { PostView } from "@/components/post/PostView";
import { getProjectPost, getProjectSlugs } from "@/content";
import { OG_IMAGES, TWITTER } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getProjectSlugs().map((slug) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getProjectPost(slug);
  if (!post) return {};
  const title = `${post.project.name} · Arthur Faria`;
  const description = post.project.description;
  return {
    title,
    description,
    openGraph: { title, description, url: `/p/${slug}`, siteName: "Arthur Faria", type: "website", images: OG_IMAGES },
    twitter: { ...TWITTER, title, description },
  };
}

// `/p/[slug]` opened directly (shared link, refresh): the post as a page.
export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = getProjectPost(slug);
  if (!post) notFound();

  return (
    <>
      <Sidebar />
      <main className="min-h-dvh pb-24 md:pb-12 md:pl-[76px]">
        <div className="mx-auto flex max-w-[935px] flex-col gap-8 md:px-5 md:pt-10">
          <PostView post={post} variant="page" />
          {/* Plain <a> on purpose: a soft <Link> to /p/* is intercepted by
              app/@modal and would open a modal over this page. */}
          <nav aria-label="More posts" className="flex justify-between px-4 text-sm font-semibold md:px-0">
            {post.prevSlug ? <a href={`/p/${post.prevSlug}`} className="text-muted hover:text-foreground">‹ Previous post</a> : <span />}
            <Link href="/profile" className="text-muted hover:text-foreground">Back to profile</Link>
            {post.nextSlug ? <a href={`/p/${post.nextSlug}`} className="text-muted hover:text-foreground">Next post ›</a> : <span />}
          </nav>
        </div>
      </main>
      <div className="fixed inset-x-0 bottom-0 z-40 md:hidden">
        <MobileNav />
      </div>
    </>
  );
}
