interface OperationStripProps {
  customers: number;
  loans: number;
  averageTax: number;
}

const OperationStrip = ({
  customers,
  loans,
  averageTax,
}: OperationStripProps) => {
  return (
    <div className="w-full">
      <div className="grid grid-cols-2 gap-4">
        <div className="text-center">
          <p className="mb-1 text-xs font-medium text-text/80 sm:text-sm">Clientes</p>
          <p className="metric-value-hero">{customers}</p>
        </div>
        <div className="text-center">
          <p className="mb-1 text-xs font-medium text-text/80 sm:text-sm">Empréstimos</p>
          <p className="metric-value-hero">{loans}</p>
        </div>
      </div>

      <div className="mt-4 border-t border-primary/10 pt-4 text-center">
        <p className="mb-1 text-xs font-medium text-text/80 sm:text-sm">Taxa média</p>
        <p className="metric-value-hero">{averageTax.toFixed(2)}%</p>
      </div>
    </div>
  );
};

export default OperationStrip;
