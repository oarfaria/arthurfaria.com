import type { ProjectPost } from "@/content/types";
import { PostCarousel } from "./PostCarousel";
import { PostDetails } from "./PostDetails";

// A post: media on the left, details on the right (stacked on mobile).
// Shared by the `/p/[slug]` page and the modal over the profile.
export function PostView({ post, variant }: { post: ProjectPost; variant: "page" | "modal" }) {
  const frame =
    variant === "modal"
      ? "md:h-[min(90dvh,820px)] md:w-[min(calc(100vw-160px),1180px)] md:rounded-r-md"
      : "md:h-[min(85dvh,720px)] md:border md:border-separator";

  return (
    <article className={`flex w-full flex-col overflow-hidden bg-background md:grid md:grid-cols-[minmax(0,1fr)_minmax(340px,420px)] ${frame}`}>
      <div className="aspect-[4/5] w-full md:aspect-auto md:h-full">
        <PostCarousel project={post.project} slides={post.slides} />
      </div>
      <div className="h-[70dvh] border-separator md:h-full md:min-h-0 md:border-l">
        <PostDetails project={post.project} />
      </div>
    </article>
  );
}
