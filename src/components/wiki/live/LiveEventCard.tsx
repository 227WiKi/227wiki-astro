// One LiveEvent on the Live index. Same card structure as the program index
// card (ProgramCard): top poster (site placeholder when absent) inset 8px on three sides with a
// concentric radius, brand title reserved at two lines, 14px field icons.
// Follows docs/ui-rules.md; listed in RULED_FILES in tests/ui-rules.test.mjs.
import type { CollectionEntry } from "astro:content";
import { CalendarDays, MapPin } from "lucide-react";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Card, CardPanel } from "@/components/ui/card";
import { defaultBlogCover } from "@/config/blog";
import { resourceUrl } from "@/lib/assets";
import { deriveLiveEvent, formatLiveDateRange, liveKindLabel } from "@/lib/live";

const iconClass = "size-3.5 shrink-0 text-muted-foreground";
// Tinted for Live, neutral for Event: the two kinds read apart at a glance.
const kindBadgeVariant = { live: "info", event: "outline" } as const satisfies Record<CollectionEntry<"liveEvents">["data"]["kind"], BadgeProps["variant"]>;

export function LiveEventCard({ event: { id, data } }: { event: Pick<CollectionEntry<"liveEvents">, "id" | "data"> }) {
  const summary = deriveLiveEvent(data.shows);
  const dateLabel = formatLiveDateRange(summary.startDate, summary.endDate);
  const venueLabel = summary.venues.join(" / ");
  const secondaryTitle = data.titleZh && data.titleZh !== data.titleJa ? data.titleZh : undefined;
  return <article data-live-kind={data.kind} className="flex min-w-0">
    <Card
      render={<a href={`/live/${id}/`} />}
      className="group w-full min-w-0 rounded-2xl outline-none transition-colors hover:border-foreground/20 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
    >
      <CardPanel className="flex min-w-0 flex-1 flex-col gap-4 p-4">
        <div className="-mx-2 -mt-2">
          <img
            src={data.poster ? resourceUrl(data.poster) : defaultBlogCover}
            alt=""
            width={1920}
            height={1080}
            loading="lazy"
            decoding="async"
            className="aspect-video w-full rounded-[max(0px,calc(var(--radius-2xl)-var(--spacing)*2-1px))] bg-muted object-cover"
          />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <h3 lang="ja" title={data.titleJa} className="line-clamp-2 [min-block-size:2.5rem] font-heading text-base leading-5 font-medium text-(--wiki-brand) underline-offset-4 group-hover:underline [overflow-wrap:anywhere]">
            {data.titleJa}
            {secondaryTitle && <span className="sr-only">，{secondaryTitle}</span>}
          </h3>
          <dl className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-x-2 gap-y-1 text-sm leading-5 text-muted-foreground">
            <div className="flex min-w-0 items-center gap-2">
              <CalendarDays aria-hidden="true" className={iconClass} />
              <dt className="sr-only">日期</dt>
              <dd className="min-w-0 truncate tabular-nums" title={dateLabel}><time dateTime={summary.startDate}>{dateLabel}</time></dd>
            </div>
            <div className="flex items-center justify-self-end">
              <dt className="sr-only">类别</dt>
              <dd><Badge variant={kindBadgeVariant[data.kind]} className="px-[calc(--spacing(2)-1px)] sm:h-5">{liveKindLabel(data.kind)}</Badge></dd>
            </div>
            <div className="flex min-w-0 items-center gap-2">
              <MapPin aria-hidden="true" className={iconClass} />
              <dt className="sr-only">会场</dt>
              <dd lang="ja" className="min-w-0 truncate" title={venueLabel}>{venueLabel}</dd>
            </div>
            {summary.showCount > 1 && <div className="flex justify-self-end">
              <dt className="sr-only">公演数</dt>
              <dd className="tabular-nums">{summary.showCount} 场</dd>
            </div>}
          </dl>
        </div>
      </CardPanel>
    </Card>
  </article>;
}
