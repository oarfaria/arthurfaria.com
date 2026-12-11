import { notFound, redirect } from "next/navigation";
import { getFeedEntryByReelId, getPostBySlug } from "@/content";

type Props = { params: Promise<{ slug: string }> };

// Until the post modal exists (#8), a post link opens the reel it lives in.
export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  const entry = post && getFeedEntryByReelId(post.reelId);
  if (!entry) notFound();
  redirect(`/r/${entry.slug}`);
}
