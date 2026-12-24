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
}: SimulationResultProps) => {
    return (
        <div className="flex flex-col gap-4">
            {showTitle && (
                <div className="flex items-center justify-between gap-3">
                    <h2 className="text-lg font-bold text-primary sm:text-xl">
                        Resultado da simulação
                    </h2>
                    {headerAction}
                </div>
            )}

            <div>
                {loanDate && (
                    <div className="flex items-baseline justify-between gap-3">
                        <p className="text-sm text-text/70 sm:text-base">
                            Data do empréstimo
                        </p>
                        <strong className="text-base text-primary text-numeric">
                            {loanDate}
                        </strong>
                    </div>
                )}

                <div
                    className={`flex items-baseline justify-between gap-3 ${
                        loanDate ? "mt-2" : ""
                    }`}
                >
                    <p className="text-sm text-text/70 sm:text-base">
                        Valor do empréstimo
                    </p>
                    <strong className="text-base text-primary text-numeric">
                        {loanAmount}
                    </strong>
                </div>

                <div className="mt-2 flex items-baseline justify-between gap-3">
                    <p className="text-sm text-text/70 sm:text-base">
                        Total a pagar
                    </p>
                    <strong className="text-base text-primary text-numeric">
                        {totalWithInterest}
                    </strong>
                </div>

                <div className="mt-2 flex items-baseline justify-between gap-3">
                    <p className="text-sm text-text/70 sm:text-base">
                        {installmentsLabel}
                    </p>
                    <strong className="text-base text-primary text-numeric">
                        {installmentValue ?? "Variáveis"}
                    </strong>
                </div>

                <div className="mt-2 flex items-baseline justify-between gap-3">
                    <p className="text-sm text-text/70 sm:text-base">Juros</p>
                    <strong className="text-base text-primary text-numeric">
                        {totalInterest}
                    </strong>
                </div>
            </div>

            <table className="w-full">
                <thead>
                    <tr>
                        <th className="pb-2 text-left text-sm font-medium text-text/70 sm:text-base">
                            Parcela
                        </th>
                        <th className="pb-2 text-left text-sm font-medium text-text/70 sm:text-base">
                            Vencimento
                        </th>
                        <th className="pb-2 text-right text-sm font-medium text-text/70 sm:text-base">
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
                            <td className="py-2 text-sm text-primary sm:text-base">
                                {row.installment}ª
                            </td>
                            <td className="py-2 text-sm text-primary sm:text-base">
                                {row.due_date}
                            </td>
                            <td className="py-2 text-right text-sm text-primary text-numeric sm:text-base">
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
