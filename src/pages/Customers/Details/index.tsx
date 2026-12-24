import { useParams } from "react-router";
import Section from "../../../components/ui/Section";
import Title from "../../../components/ui/Title";
import { useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import formatCentsToRealBRL from "../../../utils/formatCentsToRealBRL";
import InputSelect from "../../../components/ui/Input/InputSelect";
import DetailMetricCard from "./DetailMetricCard";
import LoanListItem from "./LoanListItem";
import EditCustomerModal from "./EditCustomerModal";
import QueryError from "../../../components/QueryError";
import { useCustomer } from "../../../hooks/queries";

const formatValue = (value: number) =>
  formatCentsToRealBRL(value) ?? "R$ 0,00";

type LoanStatusFilter = "all" | "paid" | "pending" | "overdue";

const LOAN_STATUS_FILTERS: { value: LoanStatusFilter; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "paid", label: "Pago" },
  { value: "pending", label: "Em aberto" },
  { value: "overdue", label: "Atrasado" },
];

const Details = () => {
  const { id } = useParams();
  const { data: customer, isError, refetch } = useCustomer(id!);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<LoanStatusFilter>("all");

  useEffect(() => {
    setStatusFilter("all");
  }, [id]);

  if (isError) {
    return (
      <Section goBack>
        <QueryError message="Não foi possível carregar o cliente." />
      </Section>
    );
  }

  if (!customer) {
    return (
      <Section goBack>
        <></>
      </Section>
    );
  }

  const filteredLoans =
    statusFilter === "all"
      ? customer.loans
      : customer.loans.filter((loan) => loan.status === statusFilter);

  return (
    <Section
      title={
        <div className="min-w-0">
          <Title className="page-title min-w-0 truncate">{customer.name}</Title>
          {customer.total_loans > 0 && (
            <p className="text-xs font-medium text-primary sm:text-sm">
              Taxa média {Number(customer.average_tax.toFixed(2))}%
            </p>
          )}
        </div>
      }
      goBack
      action={
        <button
          type="button"
          aria-label="Editar"
          onClick={() => setIsEditOpen(true)}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-primary/15 bg-white text-primary shadow-sm transition-colors hover:bg-primary/5"
        >
          <Pencil size={18} />
        </button>
      }
    >
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-3">
          <div className="rounded-md bg-white p-5 text-center shadow-sm">
            <p className="metric-label">Valor pendente</p>
            <p className="metric-value-hero mt-1">
              {formatValue(customer.amount_pending_receive)}
            </p>
            <p className="mt-1 text-sm font-medium text-tertiary sm:text-base">
              {formatValue(customer.profit_pending)} (lucro)
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <DetailMetricCard
              label="Total emprestado"
              value={formatValue(customer.amount_loaned)}
            />
            <DetailMetricCard
              label="Lucro recebido"
              value={formatValue(customer.profit)}
            />
          </div>
        </div>

        <section className="mb-20">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="text-base font-bold text-primary sm:text-lg">
              Empréstimos{" "}
              <span className="font-semibold text-text/50">
                {filteredLoans.length}
              </span>
            </h3>
            {customer.total_loans > 0 && (
              <InputSelect
                name="loanStatusFilter"
                aria-label="Filtrar empréstimos"
                value={statusFilter}
                onChange={(value) =>
                  setStatusFilter(value as LoanStatusFilter)
                }
                options={LOAN_STATUS_FILTERS}
                className="w-40 shrink-0"
              />
            )}
          </div>

          {customer.loans.length === 0 ? (
            <p className="text-sm text-text/60 sm:text-base">Nenhum empréstimo encontrado.</p>
          ) : filteredLoans.length === 0 ? (
            <p className="text-sm text-text/60 sm:text-base">Nenhum empréstimo neste filtro.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {filteredLoans.map((loan) => (
                <LoanListItem
                  key={loan.uuid}
                  uuid={loan.uuid}
                  loanDate={loan.loan_date}
                  loanValue={loan.loan_value}
                  status={loan.status}
                  openInstallments={loan.open_installments}
                />
              ))}
            </ul>
          )}
        </section>
      </div>

      {isEditOpen && (
        <EditCustomerModal
          customerId={id!}
          name={customer.name}
          phone={customer.phone}
          onClose={() => setIsEditOpen(false)}
          onSaved={async () => {
            await refetch();
            setIsEditOpen(false);
          }}
        />
      )}
    </Section>
  );
};

export default Details;
