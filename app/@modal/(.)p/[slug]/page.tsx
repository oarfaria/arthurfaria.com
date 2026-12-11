import { PostModal } from "@/components/post/PostModal";
import { PostView } from "@/components/post/PostView";
import { getProjectPost } from "@/content";

type Props = { params: Promise<{ slug: string }> };

// `/p/[slug]` opened from inside the app: the post as a modal over the page.
export default async function InterceptedPost({ params }: Props) {
  const { slug } = await params;
  const post = getProjectPost(slug);
  // Unknown slug: no modal; the page route owns the 404.
  if (!post) return null;
  return (
    <PostModal prevSlug={post.prevSlug} nextSlug={post.nextSlug}>
      <PostView post={post} variant="modal" />
    </PostModal>
  );
}
