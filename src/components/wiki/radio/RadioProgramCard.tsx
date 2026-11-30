import { CalendarDays, CircleDot, RadioTower, Mic } from "lucide-react";
import { Card, CardPanel } from "@/components/ui/card";
import { resourceUrl } from "@/lib/assets";
import { radioProgramHref, radioHostingLabel, radioStatusLabels, type RadioProgramEntry, type RadioMember } from "@/lib/radio";
export function RadioProgramCard({ program: { id, data }, members = [] }: { program: RadioProgramEntry; members?: RadioMember[] }) {
  const hosting = radioHostingLabel(data, members);
  const fields = [
    { Icon: RadioTower, label: "发布平台", value: data.broadcasters.join("、") },
    { Icon: CalendarDays, label: "首播日期", value: data.startDate },
    { Icon: CircleDot, label: "播出状态", value: data.status === "unknown" ? "" : radioStatusLabels[data.status] },
    { Icon: Mic, label: "主持与出演", value: hosting },
  ].filter(({ value }) => value);
  return <Card render={<a href={radioProgramHref(id)} />} className="group min-w-0 outline-none transition-colors hover:border-foreground/20 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none">
    <CardPanel className="flex min-w-0 items-start gap-2 p-2">
      {data.image && <div className="w-20 shrink-0 self-stretch sm:w-24"><img src={resourceUrl(data.image)} alt={`${data.titleJa} 节目封面`} loading="lazy" decoding="async" className="max-h-32 w-full rounded-[max(0px,calc(var(--radius-2xl)-var(--spacing)*2-1px))] object-contain object-top" /></div>}
      <div className="flex min-w-0 flex-1 flex-col gap-3 p-2">
        <h2 lang="ja" title={data.titleJa} className="line-clamp-2 [min-block-size:2.5rem] text-base font-medium leading-5 text-(--wiki-brand) underline-offset-4 group-hover:underline [overflow-wrap:anywhere]">{data.titleJa}</h2>
        <dl className="flex min-w-0 flex-col gap-1 text-sm leading-5 text-muted-foreground">
          {fields.map(({ Icon, label, value }) => <div key={label} className="flex min-w-0 items-center gap-2"><Icon className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" /><dt className="sr-only">{label}</dt><dd className="min-w-0 truncate" title={value}>{value}</dd></div>)}
        </dl>
      </div>
    </CardPanel>
  </Card>;
}
