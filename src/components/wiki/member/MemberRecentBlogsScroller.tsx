import type { ReactNode } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";

export function MemberRecentBlogsScroller({ children }: { children: ReactNode }) {
  return (
    <ScrollArea
      scrollFade
      scrollbarGutter
      clampContentMinWidth={false}
      className="w-full min-w-0 max-w-full [&_[data-slot=scroll-area-viewport]]:[--fade-size:2.5rem] [&_[data-slot=scroll-area-viewport]]:scroll-px-10"
    >
      {children}
    </ScrollArea>
  );
}
