import { ArrowDown, ArrowUp } from "lucide-react";
import formatCentsToRealBRL from "../../utils/formatCentsToRealBRL";
import type { ITimelineItem } from "../../pages/Dashboard";

const timelineMarkerClass = {
  payment: {
    icon: ArrowDown,
    color: "text-tertiary",
    text: "Entrada",
  },
  loan: {
    icon: ArrowUp,
    color: "text-primary",
    text: "Saída",
  },
} as const;

interface TimelineListProps {
  items: ITimelineItem[];
}

const TimelineList = ({ items }: TimelineListProps) => {
  return (
    <ol>
      {items.map((item, index) => {
        const marker = timelineMarkerClass[item.type];
        const MarkerIcon = marker.icon;
        const isLast = index === items.length - 1;

        return (
          <li key={item.id} className="relative flex gap-4 pb-6 last:pb-0">
            <div className="relative flex w-5 shrink-0 flex-col items-center">
              <span className="z-10 flex h-5 w-5 items-center justify-center bg-light">
                <MarkerIcon
                  size={16}
                  strokeWidth={2.5}
                  className={`shrink-0 ${marker.color}`}
                  aria-hidden
                />
              </span>
              {!isLast && (
                <div className="absolute top-5 bottom-0 w-px bg-primary/15" aria-hidden />
              )}
            </div>

            <div className="min-w-0 flex-1 pt-0.5">
              <div className="mb-1 flex items-center justify-between gap-3">
                <span className="text-xs tracking-wide text-primary sm:text-sm">
                  {marker.text}
                </span>
                <p className="shrink-0 text-sm font-bold text-primary text-numeric sm:text-base">
                  {formatCentsToRealBRL(item.amount, false)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-text/70 sm:text-base">
                <span>{new Date(item.date).toLocaleDateString()}</span>
                <span className="text-primary">{item.customerName}</span>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
};

export default TimelineList;
