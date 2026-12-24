import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import Button from "../../../../components/ui/Button";
import InputText from "../../../../components/ui/Input/InputText";
import InputPhone from "../../../../components/ui/Input/InputPhone";
import { handleFormEnterNavigation } from "../../../../utils/handleFormEnterNavigation";
import { useUpdateCustomer } from "../../../../hooks/queries";
import { useModal } from "../../../../contexts/Modal/useModal";

const schema = z.object({
  name: z.string().min(1, "O nome é obrigatório"),
  phone: z
    .string()
    .min(1, "O telefone é obrigatório")
    .regex(/^\d{10,11}$/, "O telefone deve conter 10 ou 11 dígitos"),
});

type FormData = z.infer<typeof schema>;

type EditCustomerModalProps = {
  customerId: string;
  name: string;
  phone: string;
  onClose: () => void;
  onSaved: () => void;
};

const EditCustomerModal = ({
  customerId,
  name,
  phone,
  onClose,
  onSaved,
}: EditCustomerModalProps) => {
  const updateCustomer = useUpdateCustomer(customerId);
  const { showAlert } = useModal();
  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name, phone },
  });

  useEffect(() => {
    reset({ name, phone });
  }, [name, phone, reset]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  const onSubmit = async (data: FormData) => {
    try {
      await updateCustomer.mutateAsync({
        name: data.name,
        phone: data.phone,
      });
      onSaved();
    } catch (error) {
      console.error("Erro ao atualizar cliente:", error);
      await showAlert("Ocorreu um erro ao atualizar o cliente.");
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-customer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-md bg-white p-6 shadow-sm"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="edit-customer-title" className="text-base font-semibold text-primary sm:text-lg">
          Editar cliente
        </h2>

        <form
          onSubmit={handleSubmit(onSubmit)}
          onKeyDown={handleFormEnterNavigation}
          className="mt-4 flex flex-col gap-3"
        >
          <InputText
            label="Nome"
            placeholder="Digite o nome do cliente"
            name="name"
            register={register}
            errors={errors}
          />
          <InputPhone
            label="Telefone"
            name="phone"
            control={control}
            errors={errors}
          />
          <div className="mt-3 flex justify-end gap-3">
            <Button
              type="button"
              variant="outline_primary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button variant="primary" type="submit" disabled={isSubmitting}>
              Salvar
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditCustomerModal;
