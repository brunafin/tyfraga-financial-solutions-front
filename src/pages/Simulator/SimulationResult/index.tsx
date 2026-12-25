import type { ReactNode } from "react";

type SimulationResultRow = {
    installment: number;
    due_date: string;
    installmentValue: string;
};

type SimulationResultProps = {
    loanDate?: string;
    loanAmount: string;
    totalWithInterest: string;
    installmentsLabel: string;
    installmentValue?: string;
    totalInterest: string;
    rows: SimulationResultRow[];
    headerAction?: ReactNode;
    showTitle?: boolean;
    comfortable?: boolean;
};

const SimulationResult = ({
    loanDate,
    loanAmount,
    totalWithInterest,
    installmentsLabel,
    installmentValue,
    totalInterest,
    rows,
    headerAction,
    showTitle = true,
    comfortable = false,
}: SimulationResultProps) => {
    const rowGapClassName = comfortable ? "mt-3.5" : "mt-2";
    const labelClassName = comfortable
        ? "shrink-0 whitespace-nowrap text-xs text-text/70"
        : "shrink-0 whitespace-nowrap text-sm text-text/70 sm:text-base";
    const valueClassName = comfortable
        ? "shrink-0 whitespace-nowrap text-base font-bold text-primary text-numeric"
        : "shrink-0 whitespace-nowrap text-base text-primary text-numeric";
    const tableHeadClassName = comfortable
        ? "whitespace-nowrap pb-3 text-xs font-medium text-text/70"
        : "whitespace-nowrap pb-2 text-sm font-medium text-text/70 sm:text-base";
    const tableCellClassName = comfortable
        ? "whitespace-nowrap py-3 text-sm text-primary"
        : "whitespace-nowrap py-2 text-sm text-primary sm:text-base";

    return (
        <div className={`flex flex-col ${comfortable ? "gap-7" : "gap-4"}`}>
            {showTitle && (
                <div className="flex items-center justify-between gap-3">
                    <h2
                        className={
                            comfortable
                                ? "text-lg font-bold text-primary"
                                : "text-lg font-bold text-primary sm:text-xl"
                        }
                    >
                        Resultado da simulação
                    </h2>
                    {headerAction}
                </div>
            )}

            <div>
                {loanDate && (
                    <div className="flex items-baseline justify-between gap-3">
                        <p className={labelClassName}>Data do empréstimo</p>
                        <strong className={valueClassName}>{loanDate}</strong>
                    </div>
                )}

                <div
                    className={`flex items-baseline justify-between gap-3 ${
                        loanDate ? rowGapClassName : ""
                    }`}
                >
                    <p className={labelClassName}>Total emprestado</p>
                    <strong className={valueClassName}>{loanAmount}</strong>
                </div>

                <div
                    className={`${rowGapClassName} flex items-baseline justify-between gap-3`}
                >
                    <p className={labelClassName}>Juros</p>
                    <strong className={valueClassName}>{totalInterest}</strong>
                </div>

                <div
                    className={`${rowGapClassName} flex items-baseline justify-between gap-3`}
                >
                    <p className={labelClassName}>Total a pagar</p>
                    <strong className={valueClassName}>
                        {totalWithInterest}
                    </strong>
                </div>

                <div
                    className={`${rowGapClassName} flex items-baseline justify-between gap-3`}
                >
                    <p className={labelClassName}>{installmentsLabel}</p>
                    <strong className={valueClassName}>
                        {installmentValue ?? "Variáveis"}
                    </strong>
                </div>
            </div>

            <table className={`w-full ${comfortable ? "mt-5" : "mt-2"}`}>
                <thead>
                    <tr>
                        <th className={`${tableHeadClassName} text-left`}>
                            Parcela
                        </th>
                        <th className={`${tableHeadClassName} text-left`}>
                            Vencimento
                        </th>
                        <th className={`${tableHeadClassName} text-right`}>
                            Valor
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row) => (
                        <tr
                            key={row.installment}
                            className="border-t border-primary/15"
                        >
                            <td className={tableCellClassName}>
                                {row.installment}ª
                            </td>
                            <td className={tableCellClassName}>
                                {row.due_date}
                            </td>
                            <td
                                className={`${tableCellClassName} text-right text-numeric`}
                            >
                                {row.installmentValue}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default SimulationResult;
