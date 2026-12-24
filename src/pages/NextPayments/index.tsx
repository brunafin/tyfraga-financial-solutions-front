import { useMemo, useState } from "react";
import NextPaymentsList from "../../components/NextPaymentsList";
import QueryError from "../../components/QueryError";
import Button from "../../components/ui/Button";
import Section from "../../components/ui/Section";
import { useNextPayments } from "../../hooks/queries";
import SelectionTotalSheet from "./SelectionTotalSheet";

const NextPayments = () => {
  const { data: nextPayments = [], isError } = useNextPayments();
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  const selectedItems = useMemo(
    () => nextPayments.filter((item) => selectedIds.has(item.id)),
    [nextPayments, selectedIds],
  );

  const totals = useMemo(
    () =>
      selectedItems.reduce(
        (acc, item) => ({
          total: acc.total + item.amount,
          principal: acc.principal + (item.principal ?? 0),
          profit: acc.profit + (item.profit ?? 0),
        }),
        { total: 0, principal: 0, profit: 0 },
      ),
    [selectedItems],
  );

  const allSelected =
    nextPayments.length > 0 && selectedIds.size === nextPayments.length;

  const handleToggleSelecting = () => {
    setIsSelecting((current) => {
      if (current) {
        setSelectedIds(new Set());
      }
      return !current;
    });
  };

  const handleToggle = (id: number) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleToggleAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
      return;
    }

    setSelectedIds(new Set(nextPayments.map((item) => item.id)));
  };

  return (
    <>
      <Section
        title="Próximos pagamentos"
        goBack
        action={
          nextPayments.length > 0 ? (
            <Button
              type="button"
              variant={isSelecting ? "outline_primary" : "primary"}
              onClick={handleToggleSelecting}
            >
              {isSelecting ? "Cancelar" : "Calcular"}
            </Button>
          ) : undefined
        }
      >
        {isError ? (
          <QueryError message="Não foi possível carregar os próximos pagamentos." />
        ) : nextPayments.length > 0 ? (
          <div className={isSelecting ? "pb-52" : undefined}>
            <NextPaymentsList
              items={nextPayments}
              selectable={isSelecting}
              selectedIds={selectedIds}
              onToggle={handleToggle}
            />
          </div>
        ) : (
          <p className="text-center text-text/70">Nenhum pagamento previsto.</p>
        )}
      </Section>

      {isSelecting && nextPayments.length > 0 && (
        <SelectionTotalSheet
          selectedCount={selectedItems.length}
          total={totals.total}
          principal={totals.principal}
          profit={totals.profit}
          allSelected={allSelected}
          onToggleAll={handleToggleAll}
        />
      )}
    </>
  );
};

export default NextPayments;
