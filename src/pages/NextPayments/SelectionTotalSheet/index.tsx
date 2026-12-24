import { useLayoutEffect, useState } from "react";
import formatCentsToRealBRL from "../../../utils/formatCentsToRealBRL";

interface SelectionTotalSheetProps {
  selectedCount: number;
  total: number;
  principal: number;
  profit: number;
  allSelected: boolean;
  onToggleAll: () => void;
}

const DESKTOP_QUERY = "(min-width: 700px)";

const formatValue = (value: number) =>
  formatCentsToRealBRL(value) ?? "R$ 0,00";

const SelectionTotalSheet = ({
  selectedCount,
  total,
  principal,
  profit,
  allSelected,
  onToggleAll,
}: SelectionTotalSheetProps) => {
  const [bottomOffset, setBottomOffset] = useState(0);
  const selectedLabel =
    selectedCount === 1 ? "1 selecionado" : `${selectedCount} selecionados`;

  useLayoutEffect(() => {
    const updateOffset = () => {
      const nav = document.querySelector("nav");
      const isDesktop = window.matchMedia(DESKTOP_QUERY).matches;
      setBottomOffset(isDesktop || !nav ? 0 : nav.getBoundingClientRect().height);
    };

    updateOffset();
    window.addEventListener("resize", updateOffset);
    return () => window.removeEventListener("resize", updateOffset);
  }, []);

  return (
    <aside
      className="fixed inset-x-0 z-50 border-t border-primary/10 bg-white px-4 py-3 shadow-[0_-8px_24px_rgba(35,47,92,0.08)] md:left-20 md:pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      style={{ bottom: bottomOffset }}
      aria-live="polite"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium text-text/80">{selectedLabel}</p>
          <button
            type="button"
            onClick={onToggleAll}
            className="text-sm font-medium text-primary underline"
          >
            {allSelected ? "Limpar seleção" : "Marcar todos"}
          </button>
        </div>

        <div>
          <p className="metric-label">Total selecionado</p>
          <p className="metric-value-hero">{formatValue(total)}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 border-t border-primary/10 pt-3">
          <div>
            <p className="metric-label">Principal</p>
            <p className="metric-value">{formatValue(principal)}</p>
          </div>
          <div>
            <p className="metric-label">Lucro</p>
            <p className="metric-value">{formatValue(profit)}</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default SelectionTotalSheet;
