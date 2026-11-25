import { useEffect, useRef, useState } from "react";
import type { EpisodeFilter } from "@/lib/program-episodes";
import { Select, SelectGroup, SelectGroupLabel, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Props {
  id: string;
  labelId: string;
  name: string;
  options: EpisodeFilter["options"];
  defaultValue: string;
}

export const EPISODE_SELECT_SET = "episode-select:set";
export const EPISODE_SELECT_CHANGE = "episode-select:change";

/**
 * A coss Select that stays in sync with the surrounding vanilla episode browser.
 * The browser writes the value to the `[data-episode-select]` host (dataset + event),
 * and listens for a bubbling change event when the reader picks an option.
 */
export default function EpisodeSelect({ id, labelId, name, options, defaultValue }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(defaultValue);
  const groups = new Map<string, EpisodeFilter["options"]>();
  for (const option of options) {
    const label = option.group ?? "";
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label)!.push(option);
  }

  useEffect(() => {
    const host = ref.current?.closest<HTMLElement>("[data-episode-select]");
    if (!host) return;
    if (host.dataset.value) setValue(host.dataset.value);
    const onSet = (event: Event) => setValue((event as CustomEvent<string>).detail);
    host.addEventListener(EPISODE_SELECT_SET, onSet);
    return () => host.removeEventListener(EPISODE_SELECT_SET, onSet);
  }, []);

  return (
    <span ref={ref} className="contents">
      <Select
        id={id}
        items={options}
        value={value}
        onValueChange={(next) => {
          if (next === null) return;
          setValue(next);
          ref.current?.dispatchEvent(new CustomEvent(EPISODE_SELECT_CHANGE, { bubbles: true, detail: { name, value: next } }));
        }}
      >
        <SelectTrigger aria-labelledby={labelId} size="lg" className="w-auto max-w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectPopup alignItemWithTrigger={false}>
          {[...groups].map(([label, items]) => label
            ? <SelectGroup key={label}>
              <SelectGroupLabel>{label}</SelectGroupLabel>
              {items.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
            </SelectGroup>
            : items.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}
        </SelectPopup>
      </Select>
    </span>
  );
}
