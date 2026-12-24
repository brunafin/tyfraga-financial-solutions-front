import OverdueAlertIcon from "../../../components/OverdueAlertIcon";
import formatCentsToRealBRL from "../../../utils/formatCentsToRealBRL";

interface OpenPortfolioCardProps {
  totalPending: number;
  principalOpen: number;
  interestPending: number;
  overdueTotal: number;
}

const formatValue = (value: number) =>
  formatCentsToRealBRL(value) ?? "R$ 0,00";

const OpenPortfolioCard = ({
  totalPending,
  principalOpen,
  interestPending,
  overdueTotal,
}: OpenPortfolioCardProps) => {
  return (
    <div className="w-full">
      <p className="mb-1 text-xs font-medium text-text/80 sm:text-sm">A receber</p>
      <p className="metric-value-hero">{formatValue(totalPending)}</p>

      <div className="mt-4 grid grid-cols-2 gap-4">
        <div>
          <p className="mb-1 text-xs font-medium text-text/80 sm:text-sm">Principal na rua</p>
          <p className="metric-value">{formatValue(principalOpen)}</p>
        </div>
        <div>
          <p className="mb-1 text-xs font-medium text-text/80 sm:text-sm">Lucro a receber</p>
          <p className="metric-value">{formatValue(interestPending)}</p>
        </div>
      </div>

      {overdueTotal > 0 && (
        <p className="mt-4 flex items-center gap-2 border-t border-primary/10 pt-4 text-sm font-medium text-primary sm:text-base">
          <OverdueAlertIcon aria-hidden />
          {formatValue(overdueTotal)} em atraso
        </p>
      )}
    </div>
  );
};

export default OpenPortfolioCard;
