import OverdueAlertIcon from "../../components/OverdueAlertIcon";
import Section from "../../components/ui/Section";
import AccumulatedTotalsCard from "./AccumulatedTotalsCard";
import OpenPortfolioCard from "./OpenPortfolioCard";
import OperationStrip from "./OperationStrip";
import SummaryCarousel from "./SummaryCarousel";
import NextPaymentsList from "../../components/NextPaymentsList";
import TimelineList from "../../components/TimelineList";
import QueryError from "../../components/QueryError";
import formatCentsToRealBRL from "../../utils/formatCentsToRealBRL";
import {
  useDashboard,
  useNextPayments,
  useTimeline,
} from "../../hooks/queries";
import { NavLink } from "react-router";

export interface ITimelineItem {
  id: number;
  type: 'loan' | 'payment';
  amount: number;
  date: string;
  customerName: string;
}

const sectionTitleClass = "section-title";
const sectionClass = "border-t border-primary/10 py-5";
const linkClass =
  "mt-4 flex justify-center text-sm text-text underline sm:text-base";

const Dashboard = () => {
  const dashboardQuery = useDashboard();
  const timelineQuery = useTimeline(5);
  const nextPaymentsQuery = useNextPayments(5);

  const isError =
    dashboardQuery.isError ||
    timelineQuery.isError ||
    nextPaymentsQuery.isError;

  const info = dashboardQuery.data;
  const timeline = timelineQuery.data ?? [];
  const nextPayments = nextPaymentsQuery.data ?? [];
  const overdueItems = info?.customersOverdue ?? [];
  const overdueTotal = overdueItems.reduce((total, item) => total + item.amount, 0);
  const totalPending = info?.totalPending || 0;
  const interestPending = info?.interestPending || 0;
  const principalOpen = Math.max(totalPending - interestPending, 0);

  if (isError) {
    return (
      <Section>
        <QueryError message="Não foi possível carregar o dashboard." />
      </Section>
    );
  }

  return (
    <>
      <Section>
        <div className="flex flex-col">
          <div className="pb-5">
            <SummaryCarousel
              slides={[
                {
                  title: "Carteira em aberto",
                  hideTitle: true,
                  content: (
                    <OpenPortfolioCard
                      totalPending={totalPending}
                      principalOpen={principalOpen}
                      interestPending={interestPending}
                      overdueTotal={overdueTotal}
                    />
                  ),
                },
                {
                  title: "Total acumulado",
                  hideTitle: true,
                  content: (
                    <AccumulatedTotalsCard
                      principal={info?.totalAmountLoaned || 0}
                      totalWithInterest={info?.totalAmountLoanedWithInterest || 0}
                      interestReceived={info?.interestReceived || 0}
                    />
                  ),
                },
                {
                  title: "Operação",
                  hideTitle: true,
                  content: (
                    <OperationStrip
                      customers={info?.totalCustomers || 0}
                      loans={info?.totalLoans || 0}
                      averageTax={info?.averageTax ?? 0}
                    />
                  ),
                },
              ]}
            />
          </div>
          <div className="pb-5">
            {nextPayments.length > 0 ? (
              <div className="mb-6">
                <h4 className={`${sectionTitleClass} mb-2`}>Próximos pagamentos</h4>
                <NextPaymentsList items={nextPayments} />
                <NavLink to="/next-payments" className={linkClass}>
                  Ver todos
                </NavLink>
              </div>
            ) : (
              <div className="mb-6">
                <p className="text-text/70 text-center">Nenhum pagamento previsto.</p>
              </div>
            )}
            {overdueItems.length > 0 ? (
              <div>
                <h4 className={`${sectionTitleClass} mb-2`}>Atrasados</h4>
                <ol>
                  {overdueItems.map((item, index) => (
                    <li key={`${item.date}-${item.customerName}-${index}`} className="border-b border-primary/10 py-2 list-row-text">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 flex-1 items-center gap-2">
                          <OverdueAlertIcon aria-label="Atrasado" />
                          <span className="shrink-0 whitespace-nowrap">{new Date(item.date).toLocaleDateString()}</span>
                          <span className="min-w-0 truncate">{item.customerName}</span>
                        </div>
                        <p className="shrink-0 whitespace-nowrap font-medium text-primary">{formatCentsToRealBRL(item.amount, false)}</p>
                      </div>
                    </li>
                  ))}
                  <li className="mt-2 flex justify-between text-sm font-bold text-primary sm:text-base">
                    <span>Total em atraso</span>
                    <span>
                      {formatCentsToRealBRL(overdueTotal, false)}
                    </span>
                  </li>
                </ol>
              </div>
            ) : (
              <div className="mx-auto">
                <p className="text-text/70 text-center">Nenhum pagamento atrasado.</p>
              </div>
            )}
          </div>
          <div className={sectionClass}>
            <h3 className={`${sectionTitleClass} mb-3`}>Histórico de operações</h3>
            <TimelineList items={timeline} />
            <NavLink to="/timeline" className={linkClass}>
              Ver todas
            </NavLink>
          </div>
        </div>
      </Section>
    </>
  )
}

export default Dashboard
