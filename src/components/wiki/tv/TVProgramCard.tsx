import type { CollectionEntry } from "astro:content";
import { CalendarDays, RadioTower } from "lucide-react";
import { ProgramCard } from "@/components/wiki/program/ProgramCard";
import { resourceUrl } from "@/lib/assets";
import { statusLabels, programHref } from "@/lib/tv";

export function TVProgramCard({ program: { id, data } }: { program: Pick<CollectionEntry<"tvPrograms">, "id" | "data"> }) {
  return <ProgramCard href={programHref(id)} title={data.titleJa} image={data.image && resourceUrl(data.image)} fields={[
    { icon: CalendarDays, label: "首播日期", value: data.startDate, dateTime: data.startDate },
    { icon: RadioTower, label: "播出状态", value: statusLabels[data.status] },
  ]} />;
}
