import formatCentsToRealBRL from "../../utils/formatCentsToRealBRL";

export interface NextPaymentListItem {
  id?: number;
  date: string;
  customerName: string;
  amount: number;
}

interface NextPaymentsListProps {
  items: NextPaymentListItem[];
  selectable?: boolean;
  selectedIds?: ReadonlySet<number>;
  onToggle?: (id: number) => void;
}

const NextPaymentsList = ({
  items,
  selectable = false,
  selectedIds,
  onToggle,
}: NextPaymentsListProps) => {
  return (
    <ol>
      {items.map((item, index) => {
        const itemId = item.id;
        const isSelected = itemId != null && selectedIds?.has(itemId);
        const rowKey = itemId ?? `${item.date}-${item.customerName}-${index}`;

        const content = (
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              {selectable && itemId != null && (
                <input
                  type="checkbox"
                  checked={Boolean(isSelected)}
                  onChange={() => onToggle?.(itemId)}
                  className="h-5 w-5 shrink-0 accent-primary"
                  aria-label={`Selecionar pagamento de ${item.customerName}`}
                />
              )}
              <span className="shrink-0 whitespace-nowrap">
                {new Date(item.date).toLocaleDateString()}
              </span>
              <span className="min-w-0 truncate">{item.customerName}</span>
            </div>
            <p className="shrink-0 whitespace-nowrap font-medium text-primary">
              {formatCentsToRealBRL(item.amount, false)}
            </p>
          </div>
        );

        return (
          <li
            key={rowKey}
            className="border-b border-primary/10 py-2 list-row-text"
          >
            {selectable && itemId != null ? (
              <label className="block cursor-pointer">
                {content}
              </label>
            ) : (
              content
            )}
          </li>
        );
      })}
    </ol>
  );
};

export default NextPaymentsList;
