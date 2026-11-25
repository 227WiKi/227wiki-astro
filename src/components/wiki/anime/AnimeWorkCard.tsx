import { Building2, CalendarDays, Clapperboard, Layers } from "lucide-react";
import { Card, CardPanel } from "@/components/ui/card";
import { animePosterUrl, animeWorkHref, type AnimeWorkEntry } from "@/lib/anime";

export function AnimeWorkCard({ work: { id, data } }: { work: AnimeWorkEntry }) {
  const isPosterVertical = data.type === "tv";
  const fields = [
    { Icon: Clapperboard, label: "作品类型", value: data.typeLabel },
    { Icon: CalendarDays, label: "首播或公开年份", value: data.releaseYear },
    { Icon: Layers, label: "集数", value: data.episodeCount },
    { Icon: Building2, label: "动画制作", value: data.studio },
  ];

  return (
    <Card
      render={<a href={animeWorkHref(id)} />}
      className="anime-work-card group h-full min-w-0 outline-none transition-colors hover:border-foreground/20 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
    >
      <CardPanel
        className={
          isPosterVertical
            ? "flex h-full min-w-0 flex-1 flex-row items-center gap-2 p-2"
            : "flex h-full min-w-0 flex-1 flex-col gap-2 p-2 sm:flex-row sm:items-center"
        }
      >
        {data.poster && (
          <img
            src={animePosterUrl(data.poster)}
            alt={`${data.title} 海报`}
            width={isPosterVertical ? 709 : 1280}
            height={isPosterVertical ? 1059 : 720}
            loading="lazy"
            decoding="async"
            className={
              isPosterVertical
                ? "aspect-[709/1059] h-36 w-auto shrink-0 rounded-[max(0px,calc(var(--radius-2xl)-var(--spacing)*2-1px))] object-cover sm:h-40"
                : "aspect-[1280/720] w-full shrink-0 rounded-[max(0px,calc(var(--radius-2xl)-var(--spacing)*2-1px))] object-cover sm:h-40 sm:w-auto"
            }
          />
        )}
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 p-2">
          <h2
            lang={data.title === data.titleJa ? "ja" : undefined}
            title={data.title}
            className="line-clamp-2 [min-block-size:2.5rem] font-heading text-base font-medium leading-5 text-(--wiki-brand) underline-offset-4 group-hover:underline [overflow-wrap:anywhere]"
          >
            {data.title}
          </h2>
          <dl className="flex min-w-0 flex-col gap-1 text-sm leading-5 text-muted-foreground">
            {fields.map(({ Icon, label, value }) => (
              <div key={label} className="flex min-w-0 items-center gap-2">
                <Icon className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                <dt className="sr-only">{label}</dt>
                <dd className="min-w-0 truncate" title={value}>
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </CardPanel>
    </Card>
  );
}
