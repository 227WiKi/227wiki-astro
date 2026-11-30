import { CalendarDays, User } from "lucide-react";
import { Card, CardPanel } from "@/components/ui/card";
import { defaultBlogCover } from "@/config/blog";
import type { BlogPostMetadata } from "@/lib/blog";
import { blogUrls, type BlogUrls } from "@/lib/blog-urls";

const iconClass = "size-3.5 shrink-0 text-muted-foreground";

export interface BlogPostCardProps {
  post: BlogPostMetadata;
  urls?: BlogUrls;
  headingLevel?: "h2" | "h3";
  showDescription?: boolean;
}

export function BlogPostCard({
  post,
  urls = blogUrls,
  headingLevel = "h3",
  showDescription = true,
}: BlogPostCardProps) {
  const Heading = headingLevel;
  const href = urls.post(post.id);
  const coverSrc = post.cover ?? defaultBlogCover;
  const hasTitle = post.title.length > 0;
  const ariaLabel = hasTitle ? undefined : `${post.author} ${post.date} 博客文章`;

  return (
    <article className="flex min-w-0">
      <Card
        render={<a href={href} aria-label={ariaLabel} />}
        className="group w-full min-w-0 rounded-2xl outline-none transition-[border-color] hover:border-foreground/20 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
      >
        <CardPanel className="flex min-w-0 flex-1 flex-col gap-4 p-4">
          <div className="-mx-2 -mt-2">
            <img
              src={coverSrc}
              data-blog-cover=""
              alt=""
              width={1024}
              height={576}
              loading="lazy"
              decoding="async"
              className="aspect-video w-full rounded-[max(0px,calc(var(--radius-2xl)-var(--spacing)*2-1px))] bg-muted object-cover object-center"
            />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <div className="flex min-w-0 flex-col gap-2">
              <Heading
                lang={hasTitle ? "ja" : undefined}
                title={hasTitle ? post.title : undefined}
                aria-hidden={hasTitle ? undefined : true}
                className="line-clamp-2 [min-block-size:2.5rem] font-heading text-base leading-5 font-medium text-(--wiki-brand) underline-offset-4 group-hover:underline [overflow-wrap:anywhere]"
              >
                {hasTitle ? post.title : "\u00A0"}
              </Heading>
              {showDescription && post.description && (
                <p
                  lang="ja"
                  className="line-clamp-2 text-sm leading-5 text-muted-foreground [overflow-wrap:anywhere]"
                >
                  {post.description}
                </p>
              )}
            </div>
            <dl className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 text-sm leading-5 text-muted-foreground">
              <div className="flex min-w-0 items-center gap-2">
                <User aria-hidden="true" className={iconClass} />
                <dt className="sr-only">作者</dt>
                <dd lang="ja" className="min-w-0 truncate" title={post.author}>
                  {post.author}
                </dd>
              </div>
              <div className="flex min-w-0 items-center gap-2">
                <CalendarDays aria-hidden="true" className={iconClass} />
                <dt className="sr-only">日期</dt>
                <dd className="min-w-0 truncate tabular-nums" title={post.date}>
                  <time dateTime={post.date}>{post.date}</time>
                </dd>
              </div>
            </dl>
          </div>
        </CardPanel>
      </Card>
    </article>
  );
}
