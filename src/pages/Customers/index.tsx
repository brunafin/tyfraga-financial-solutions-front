import { Plus } from "lucide-react";
import Section from "../../components/ui/Section";
import ButtonLink from "../../components/ui/ButtonNavLink";
import CustomerListItem from "./CustomerListItem";
import QueryError from "../../components/QueryError";
import { useCustomers } from "../../hooks/queries";

const Customers = () => {
  const { data: list = [], isError } = useCustomers();

  return (
    <Section
      title="Clientes"
      action={
        <ButtonLink to="/customers/create">
          <Plus size={18} />
          Novo cliente
        </ButtonLink>
      }
    >
      {isError ? (
        <QueryError message="Não foi possível carregar os clientes." />
      ) : list.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {list.map((customer) => (
            <CustomerListItem
              key={customer.uuid}
              uuid={customer.uuid}
              name={customer.name}
            />
          ))}
        </ul>
      ) : (
        <p className="text-sm text-text/60 sm:text-base">Nenhum cliente encontrado</p>
      )}
    </Section>
  );
};

export default Customers;
