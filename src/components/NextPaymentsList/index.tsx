import formatCentsToRealBRL from "../../utils/formatCentsToRealBRL";
import type { ITimelineItem } from "../../pages/Dashboard";

interface NextPaymentsListProps {
  items: ITimelineItem[];
}

const NextPaymentsList = ({ items }: NextPaymentsListProps) => {
  return (
    <ol>
      {items.map((item, index) => (
        <li
          key={`${item.date}-${item.customerName}-${index}`}
          className="border-b border-primary/10 py-2 list-row-text"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <span className="shrink-0 whitespace-nowrap">
                {new Date(item.date).toLocaleDateString()}
              </span>
              <span className="min-w-0 truncate">{item.customerName}</span>
            </div>
            <p className="shrink-0 whitespace-nowrap font-medium text-primary">
              {formatCentsToRealBRL(item.amount, false)}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
};

export default NextPaymentsList;
