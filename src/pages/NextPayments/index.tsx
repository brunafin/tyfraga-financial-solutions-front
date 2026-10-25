import NextPaymentsList from "../../components/NextPaymentsList";
import QueryError from "../../components/QueryError";
import Section from "../../components/ui/Section";
import { useNextPayments } from "../../hooks/queries";

const NextPayments = () => {
  const { data: nextPayments = [], isError } = useNextPayments();

  return (
    <Section title="Próximos pagamentos" goBack>
      {isError ? (
        <QueryError message="Não foi possível carregar os próximos pagamentos." />
      ) : nextPayments.length > 0 ? (
        <NextPaymentsList items={nextPayments} />
      ) : (
        <p className="text-center text-text/70">Nenhum pagamento previsto.</p>
      )}
    </Section>
  );
};

export default NextPayments;
