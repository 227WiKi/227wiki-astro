import type { LucideIcon } from "lucide-react";
import { Card, CardPanel } from "@/components/ui/card";

const iconClass = "size-3.5 shrink-0 text-muted-foreground";

/** Static card: one navigation target, with the same text structure with or without artwork. */
export function ProgramCard({ href, title, lang = "ja", image, fields }: {
  href: string;
  title: string;
  lang?: string;
  image?: string;
  fields: { icon: LucideIcon; label: string; value: string; dateTime?: string }[];
}) {
  return <Card
    render={<a href={href} />}
    className="group min-w-0 rounded-2xl outline-none transition-colors hover:border-foreground/20 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
  >
    <CardPanel className="flex min-w-0 flex-1 flex-col gap-4 p-4">
      {image && <div className="-mx-2 -mt-2"><img src={image} alt={`${title} 宣传图`} width={1200} height={675} loading="lazy" decoding="async" className="aspect-video w-full rounded-[max(0px,calc(var(--radius-2xl)-var(--spacing)*2-1px))] object-contain" /></div>}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h2 lang={lang} title={title} className="line-clamp-2 [min-block-size:2.5rem] font-heading text-base leading-5 font-medium text-(--wiki-brand) underline-offset-4 group-hover:underline [overflow-wrap:anywhere]">{title}</h2>
        <dl className="flex min-w-0 flex-col gap-1 text-sm leading-5 text-muted-foreground">
          {fields.map(({ icon: Icon, label, value, dateTime }) => <div key={label} className="flex min-w-0 items-center gap-2">
            <Icon aria-hidden="true" className={iconClass} />
            <dt className="sr-only">{label}</dt>
            <dd className="min-w-0 truncate" title={value}>{dateTime ? <time dateTime={dateTime}>{value}</time> : value}</dd>
          </div>)}
        </dl>
      </div>
    </CardPanel>
  </Card>;
}
