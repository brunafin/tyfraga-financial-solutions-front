import formatCentsToRealBRL from "../../../utils/formatCentsToRealBRL";

interface AccumulatedTotalsCardProps {
  principal: number;
  totalWithInterest: number;
  interestReceived: number;
}

const formatValue = (value: number) =>
  formatCentsToRealBRL(value) ?? "R$ 0,00";

const AccumulatedTotalsCard = ({
  principal,
  totalWithInterest,
  interestReceived,
}: AccumulatedTotalsCardProps) => {
  const estimatedProfit = totalWithInterest - principal;

  return (
    <div className="w-full">
      <p className="mb-1 text-xs font-medium text-text/80 sm:text-sm">Principal emprestado</p>
      <p className="metric-value-hero">{formatValue(principal)}</p>

      <div className="mt-4 grid grid-cols-2 gap-4">
        <div>
          <p className="mb-1 text-xs font-medium text-text/80 sm:text-sm">Lucro recebido</p>
          <p className="metric-value">{formatValue(interestReceived)}</p>
        </div>
        <div>
          <p className="mb-1 text-xs font-medium text-text/80 sm:text-sm">Lucro estimado</p>
          <p className="metric-value">{formatValue(estimatedProfit)}</p>
        </div>
      </div>
    </div>
  );
};

export default AccumulatedTotalsCard;
