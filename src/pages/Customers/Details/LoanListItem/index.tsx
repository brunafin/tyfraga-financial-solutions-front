import { NavLink } from "react-router";
import { Check, ChevronRight } from "lucide-react";
import formatCentsToRealBRL from "../../../../utils/formatCentsToRealBRL";
import { formatDateTimeBR } from "../../../../utils/formatDateTimetoBr";

const STATUS_BAR_CLASS = {
  pending: "bg-primary",
  overdue: "bg-red-500",
} as const;

interface LoanListItemProps {
  uuid: string;
  loanDate: string;
  loanValue: number;
  status: "paid" | "pending" | "overdue";
  openInstallments: number;
}

const LoanListItem = ({
  uuid,
  loanDate,
  loanValue,
  status,
  openInstallments,
}: LoanListItemProps) => {
  const isPaid = status === "paid";
  const openInstallmentsLabel =
    openInstallments === 1
      ? "falta 1 parcela"
      : `faltam ${openInstallments} parcelas`;

  return (
    <li>
      <NavLink
        to={`/loans/${uuid}`}
        className="relative flex overflow-hidden rounded-md bg-white shadow-sm transition-shadow hover:shadow-md"
      >
        {status !== "paid" && (
          <div
            className={`absolute top-3 bottom-3 left-0 w-1 rounded-full ${STATUS_BAR_CLASS[status]}`}
            aria-hidden
          />
        )}
        <div className="flex flex-1 items-center justify-between gap-3 p-4 pl-5">
          <div>
            <p className="flex flex-wrap items-center gap-1.5 text-sm font-medium text-text/80 sm:text-base">
              {formatDateTimeBR(loanDate)}
              {!isPaid && openInstallments > 0 && (
                <span>{openInstallmentsLabel}</span>
              )}
              {isPaid && (
                <Check
                  size={20}
                  className="shrink-0 text-text/80"
                  aria-label="Pago"
                />
              )}
            </p>
            <p className="text-base font-bold text-primary text-numeric sm:text-lg">
              {formatCentsToRealBRL(loanValue)}
            </p>
          </div>
          <ChevronRight className="shrink-0 text-text/30" size={20} />
        </div>
      </NavLink>
    </li>
  );
};

export default LoanListItem;
