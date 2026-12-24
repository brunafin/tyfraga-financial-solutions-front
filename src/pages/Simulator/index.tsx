import { useEffect, useMemo, useRef, useState } from "react";
import Section from "../../components/ui/Section";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import Button from "../../components/ui/Button";
import InputSelect from "../../components/ui/Input/InputSelect";
import InputDate from "../../components/ui/Input/InputDate";
import InputCurrency from "../../components/ui/Input/InputCurrency";
import InputPercentage from "../../components/ui/Input/InputPercentage";
import { calculateByRate } from "../../utils/calculateInstallmentValue";
import {
    calculateByInstallment,
    calculateByVariableInstallments,
} from "../../utils/calculateTax";
import formatToCurrencyBRL from "../../utils/formatToCurrencyBRL";
import { formatDateBR } from "../../utils/formatDateBR";
import IconButton from "../../components/ui/ButtonIcon";
import { Maximize2, PlusCircle, Share2, TrashIcon, X } from "lucide-react";
import { useNavigate } from "react-router";
import { handleFormEnterNavigation } from "../../utils/handleFormEnterNavigation";
import QueryError from "../../components/QueryError";
import { useCreateLoan, useCustomers } from "../../hooks/queries";
import { useModal } from "../../contexts/Modal/useModal";
import SimulatorActionBar from "./SimulatorActionBar";
import SimulationResult from "./SimulationResult";
import {
    captureSimulationPrint,
    shareSimulationPrint,
} from "./shareSimulationPrint";

const schema = z.object({
    customer_id: z.string(),
    initial_date: z.string(),
    value: z.number().positive("O valor deve ser positivo").nullable(),
    installment_value: z
        .number()
        .min(0, "O valor da parcela deve ser positivo"),
    tax: z.number().min(0, "A taxa deve ser um número positivo ou zero"),
    observation: z.string().optional(),
    type: z.enum(["tax", "installment", "custom"]),
    payment_dates: z.array(z.string()).optional(),
    payment_values: z.array(z.number()).optional(),
});

type FormData = z.infer<typeof schema>;

type CalculationResult = {
    totalWithInterest: number;
    totalInterest: number;
    monthlyRate: number;
    installmentValue?: number;
    installmentValues?: number[];
};

const TYPE_OPTIONS = [
    { label: "Taxa", value: "tax" },
    { label: "Parcela", value: "installment" },
    { label: "Variável", value: "custom" },
] as const;

const DEFAULT_TAX = 20;

const formatMoney = (value: number) =>
    formatToCurrencyBRL(value) ?? "R$ 0,00";

const getEqualInstallmentValue = (result: CalculationResult) => {
    if (result.installmentValue != null) {
        return result.installmentValue;
    }

    const values = result.installmentValues;

    if (!values?.length) {
        return undefined;
    }

    return values.every((value) => value === values[0]) ? values[0] : undefined;
};

const formatInstallmentsLabel = (count: number, hasEqualValue: boolean) => {
    const noun = count === 1 ? "parcela" : "parcelas";

    return hasEqualValue ? `${count} ${noun} de` : `${count} ${noun}`;
};

const getFormFingerprint = (values: FormData) =>
    JSON.stringify({
        customer_id: values.customer_id,
        initial_date: values.initial_date,
        value: values.value,
        installment_value: values.installment_value,
        tax: values.tax,
        type: values.type,
        payment_dates: values.payment_dates ?? [],
        payment_values: values.payment_values ?? [],
        observation: values.observation ?? "",
    });

const Simulator = () => {
    const navigate = useNavigate();
    const createLoan = useCreateLoan();
    const { showAlert } = useModal();
    const { data: customers = [], isError } = useCustomers();

    const resultRef = useRef<HTMLDivElement | null>(null);
    const fullscreenPrintRef = useRef<HTMLDivElement | null>(null);
    const printFileRef = useRef<File | null>(null);
    const appliedCustomerTaxRef = useRef<string | null>(null);
    const [calculationResult, setCalculationResult] =
        useState<CalculationResult | null>(null);
    const [resultFingerprint, setResultFingerprint] = useState<string | null>(
        null
    );
    const [tableData, setTableData] = useState<
        {
            installment: number;
            due_date: string;
            installmentValue: string;
        }[]
    >([]);
    const [isResultFullscreen, setIsResultFullscreen] = useState(false);
    const [isSharingPrint, setIsSharingPrint] = useState(false);

    const {
        register,
        control,
        getValues,
        setValue,
        handleSubmit,
        formState: { errors },
    } = useForm<FormData>({
        resolver: zodResolver(schema),
        defaultValues: {
            customer_id: "",
            initial_date: new Date().toISOString().split("T")[0],
            value: null,
            installment_value: 0,
            tax: DEFAULT_TAX,
            observation: "",
            payment_dates: [],
            payment_values: [],
            type: "tax",
        },
    });

    const formValues = useWatch({ control });
    const customerId = formValues.customer_id ?? "";
    const formType = formValues.type ?? "tax";
    const paymentDates = formValues.payment_dates;
    const paymentValues = formValues.payment_values;
    const loanAmount = formValues.value;
    const installmentValueWatch = formValues.installment_value ?? 0;
    const taxWatch = formValues.tax ?? DEFAULT_TAX;
    const initialDate = formValues.initial_date ?? "";

    const formFingerprint = useMemo(
        () =>
            getFormFingerprint({
                customer_id: customerId,
                initial_date: initialDate,
                value: loanAmount ?? null,
                installment_value: installmentValueWatch,
                tax: taxWatch,
                type: formType,
                payment_dates: paymentDates,
                payment_values: paymentValues,
                observation: formValues.observation,
            }),
        [
            customerId,
            initialDate,
            loanAmount,
            installmentValueWatch,
            taxWatch,
            formType,
            paymentDates,
            paymentValues,
            formValues.observation,
        ]
    );

    const hasValidResult = Boolean(
        calculationResult && resultFingerprint === formFingerprint
    );

    useEffect(() => {
        if (!hasValidResult) {
            setIsResultFullscreen(false);
        }
    }, [hasValidResult]);

    useEffect(() => {
        if (!isResultFullscreen) {
            return;
        }

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsResultFullscreen(false);
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isResultFullscreen]);

    useEffect(() => {
        printFileRef.current = null;

        if (!isResultFullscreen) {
            return;
        }

        let cancelled = false;

        const preparePrint = async () => {
            await new Promise<void>((resolve) => {
                requestAnimationFrame(() => resolve());
            });

            if (cancelled || !fullscreenPrintRef.current) {
                return;
            }

            try {
                const file = await captureSimulationPrint(
                    fullscreenPrintRef.current
                );

                if (!cancelled) {
                    printFileRef.current = file;
                }
            } catch {
                printFileRef.current = null;
            }
        };

        void preparePrint();

        return () => {
            cancelled = true;
        };
    }, [isResultFullscreen, tableData]);

    const selectedCustomer = customers.find((item) => item.uuid === customerId);
    const hasCustomerAverageTax =
        !!customerId && !!selectedCustomer?.averageTax;
    const referenceTax = selectedCustomer?.averageTax || DEFAULT_TAX;
    const taxHint = hasCustomerAverageTax
        ? `taxa média ${referenceTax}%`
        : `taxa padrão ${referenceTax}%`;

    useEffect(() => {
        if (!customerId) {
            if (appliedCustomerTaxRef.current !== null) {
                setValue("tax", DEFAULT_TAX);
                appliedCustomerTaxRef.current = null;
            }
            return;
        }

        if (appliedCustomerTaxRef.current === customerId) {
            return;
        }

        if (!selectedCustomer) {
            return;
        }

        appliedCustomerTaxRef.current = customerId;
        setValue(
            "tax",
            selectedCustomer.averageTax
                ? Number(selectedCustomer.averageTax.toFixed(2))
                : DEFAULT_TAX
        );
    }, [customerId, selectedCustomer, setValue]);

    const onSubmit = async (data: FormData) => {
        if (!data.customer_id) {
            await showAlert("Selecione um cliente para emprestar");
            return;
        }

        if (!data.value) {
            await showAlert("Preencha o valor do empréstimo");
            return;
        }

        if (!calculationResult || resultFingerprint !== getFormFingerprint(data)) {
            await showAlert("Simule o empréstimo antes de emprestar");
            return;
        }

        const installmentPaymentValues = data.payment_values || [];
        const isCustom = data.type === "custom";

        const obj = {
            customer_id: data.customer_id,
            original_value: data.value,
            loan_value: calculationResult.totalWithInterest * 100,
            loan_date: data.initial_date,
            tax: data.tax,
            installment_value: isCustom
                ? Math.round(
                      installmentPaymentValues.reduce((acc, value) => acc + value, 0) /
                          installmentPaymentValues.length
                  )
                : data.installment_value,
            installments:
                data.payment_dates?.map((date, index) => ({
                    ref: index + 1,
                    due_date: date,
                    ...(isCustom
                        ? { installment_value: installmentPaymentValues[index] }
                        : {}),
                })) || [],
            observation: data.observation,
        };

        try {
            await createLoan.mutateAsync(obj);

            navigate(`/customers/${data.customer_id}`);
        } catch (error) {
            console.error("Erro ao criar empréstimo:", error);

            await showAlert(
                "Ocorreu um erro ao criar o empréstimo. Por favor, tente novamente."
            );
        }
    };

    const handleCalculationLoan = async () => {
        const values = getValues();
        const currentPaymentDates = values.payment_dates;
        const currentPaymentValues = values.payment_values;
        const currentFormType = values.type;

        const parsedPaymentDates: Date[] =
            (currentPaymentDates
                ?.map((date) => (date ? new Date(date) : null))
                .filter(Boolean) as Date[]) || [];

        if (
            currentPaymentDates?.length !== parsedPaymentDates.length ||
            parsedPaymentDates.length === 0
        ) {
            await showAlert("Preencha todas as datas das parcelas");
            return;
        }

        const loanDate = new Date(values.initial_date);
        const principal = (values.value || 0) / 100;

        if (!principal) {
            await showAlert("Preencha o valor do empréstimo");
            return;
        }

        const installmentValue = (values.installment_value || 0) / 100;

        let result: CalculationResult | null = null;

        try {
            if (currentFormType === "tax") {
                result = calculateByRate(
                    principal,
                    values.tax / 100,
                    loanDate,
                    parsedPaymentDates
                );

                setValue(
                    "installment_value",
                    result.installmentValue! * 100
                );

                const tableDataResult =
                    currentPaymentDates?.map((date, index) => ({
                        installment: index + 1,
                        due_date: formatDateBR(date),
                        installmentValue: result?.installmentValue
                            ? `${formatMoney(result.installmentValue)}`
                            : "—",
                    })) || [];

                setTableData(tableDataResult);
            } else if (currentFormType === "installment") {
                if (!installmentValue) {
                    await showAlert("Preencha o valor da parcela");
                    return;
                }

                result = calculateByInstallment(
                    principal,
                    installmentValue,
                    loanDate,
                    parsedPaymentDates
                );

                setValue("tax", result.monthlyRate, {
                    shouldValidate: true,
                    shouldDirty: true,
                    shouldTouch: true,
                });

                const tableDataResult =
                    currentPaymentDates?.map((date, index) => ({
                        installment: index + 1,
                        due_date: formatDateBR(date),
                        installmentValue: installmentValue
                            ? `${formatMoney(installmentValue)}`
                            : "—",
                    })) || [];

                setTableData(tableDataResult);
            } else {
                const customPaymentValues = currentPaymentValues || [];

                if (customPaymentValues.length !== parsedPaymentDates.length) {
                    await showAlert("Preencha o valor de todas as parcelas");
                    return;
                }

                const cashFlows = parsedPaymentDates.map((date, index) => {
                    const value = (customPaymentValues[index] || 0) / 100;

                    if (value <= 0) {
                        throw new Error(
                            "Todas as parcelas devem ter valor positivo"
                        );
                    }

                    return { value, date };
                });

                result = calculateByVariableInstallments(
                    principal,
                    loanDate,
                    cashFlows
                );

                setValue("tax", result.monthlyRate, {
                    shouldValidate: true,
                    shouldDirty: true,
                    shouldTouch: true,
                });

                const tableDataResult =
                    currentPaymentDates?.map((date, index) => ({
                        installment: index + 1,
                        due_date: formatDateBR(date),
                        installmentValue: `${formatMoney(
                            cashFlows[index].value
                        )}`,
                    })) || [];

                setTableData(tableDataResult);
            }
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Não foi possível calcular a simulação";

            await showAlert(message);
            return;
        }

        setCalculationResult(result);
        setResultFingerprint(getFormFingerprint(getValues()));

        setTimeout(() => {
            resultRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "start",
            });
        }, 100);
    };

    const handleAddInstallment = () => {
        const currentDates = getValues("payment_dates") || [];
        const currentValues = getValues("payment_values") || [];

        setValue("payment_dates", [...currentDates, ""], {
            shouldDirty: true,
        });
        setValue("payment_values", [...currentValues, 0], {
            shouldDirty: true,
        });
    };

    const handleRemoveInstallment = (index: number) => {
        const currentDates = getValues("payment_dates") || [];
        const currentValues = getValues("payment_values") || [];

        setValue(
            "payment_dates",
            currentDates.filter((_: string, i: number) => i !== index),
            { shouldDirty: true }
        );
        setValue(
            "payment_values",
            currentValues.filter((_: number, i: number) => i !== index),
            { shouldDirty: true }
        );
    };

    const isSimulateDisabled =
        !paymentDates?.length ||
        paymentDates.some((item) => !item) ||
        (formType === "custom" &&
            (paymentValues?.length !== paymentDates?.length ||
                paymentValues?.some((value) => !value)));

    if (isError) {
        return (
            <Section title="Simulador">
                <QueryError message="Não foi possível carregar os clientes." />
            </Section>
        );
    }

    const customerOptions = customers.map((customer) => ({
        label: customer.name,
        value: customer.uuid,
    }));

    const needsCustomerToLend = hasValidResult && !customerId;
    const actionBarPadding = needsCustomerToLend ? "pb-44" : "pb-28";
    const installmentCount = tableData.length || paymentDates?.length || 0;
    const equalInstallmentValue = calculationResult
        ? getEqualInstallmentValue(calculationResult)
        : undefined;
    const resultLoanDate = formatDateBR(initialDate);
    const resultLoanAmount = formatMoney((loanAmount || 0) / 100);
    const resultInstallmentsLabel = formatInstallmentsLabel(
        installmentCount,
        equalInstallmentValue != null
    );
    const resultInstallmentValue =
        equalInstallmentValue != null
            ? formatMoney(equalInstallmentValue)
            : undefined;

    const handleSharePrint = async () => {
        if (!calculationResult) {
            return;
        }

        setIsSharingPrint(true);

        try {
            const file =
                printFileRef.current ??
                (fullscreenPrintRef.current
                    ? await captureSimulationPrint(fullscreenPrintRef.current)
                    : null);

            if (!file) {
                throw new Error("Não foi possível gerar o print");
            }

            printFileRef.current = file;

            const fallbackText = [
                "Resultado da simulação",
                `Data do empréstimo: ${resultLoanDate}`,
                `Valor do empréstimo: ${resultLoanAmount}`,
                `Total a pagar: ${formatMoney(
                    calculationResult.totalWithInterest
                )}`,
                `${resultInstallmentsLabel} ${
                    resultInstallmentValue ?? "Variáveis"
                }`,
                `Juros: ${formatMoney(calculationResult.totalInterest)}`,
            ].join("\n");

            await shareSimulationPrint(file, fallbackText);
        } catch (error) {
            if (error instanceof DOMException && error.name === "AbortError") {
                return;
            }

            await showAlert("Não foi possível compartilhar o print");
        } finally {
            setIsSharingPrint(false);
        }
    };

    return (
        <Section title="Simulador">
            <form
                onSubmit={(event) => event.preventDefault()}
                onKeyDown={handleFormEnterNavigation}
                className={`flex flex-col gap-4 ${actionBarPadding}`}
            >
                <InputSelect
                    control={control}
                    label="Cliente"
                    name="customer_id"
                    options={customerOptions}
                    errors={errors}
                    placeholder="Selecione um cliente"
                />

                <InputDate
                    label="Data empréstimo"
                    name="initial_date"
                    register={register}
                    errors={errors}
                />

                <InputCurrency
                    control={control}
                    label="Valor"
                    name="value"
                    errors={errors}
                />

                <div className="flex flex-col gap-2">
                    <span className="input-label">Tipo</span>
                    <Controller
                        name="type"
                        control={control}
                        render={({ field }) => (
                            <div
                                className="grid grid-cols-3 gap-2"
                                role="radiogroup"
                                aria-label="Tipo de simulação"
                            >
                                {TYPE_OPTIONS.map((option) => {
                                    const selected = field.value === option.value;

                                    return (
                                        <button
                                            key={option.value}
                                            type="button"
                                            role="radio"
                                            aria-checked={selected}
                                            data-form-field
                                            onClick={() => field.onChange(option.value)}
                                            className={`min-h-12 rounded-md border px-2 text-sm font-semibold transition-colors ${
                                                selected
                                                    ? "border-primary bg-primary text-white"
                                                    : "border-primary/15 bg-white text-text"
                                            }`}
                                        >
                                            {option.label}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    />
                </div>

                {formType === "tax" && (
                    <InputPercentage
                        control={control}
                        label={
                            <span className="flex w-full items-center justify-between gap-2">
                                <span>Taxa de juros (%)</span>
                                <span className="text-primary">({taxHint})</span>
                            </span>
                        }
                        name="tax"
                        errors={errors}
                    />
                )}

                {formType === "installment" && (
                    <InputCurrency
                        control={control}
                        label="Valor da parcela"
                        name="installment_value"
                        errors={errors}
                    />
                )}

                <div className="flex flex-col gap-3">
                    {paymentDates && paymentDates.length > 0 ? (
                        <div className="flex flex-col">
                            {Array.from({
                                length: paymentDates.length,
                            }).map((_, index) => (
                                <div
                                    key={index}
                                    className={`flex flex-col gap-2 ${
                                        index > 0
                                            ? "mt-3 border-t border-primary/15 pt-3"
                                            : ""
                                    }`}
                                >
                                    <p className="input-label">
                                        Parcela {index + 1}
                                    </p>

                                    {formType === "custom" && (
                                        <InputDate
                                            name={`payment_dates.${index}`}
                                            register={register}
                                            errors={errors}
                                            aria-label={`Data da parcela ${index + 1}`}
                                        />
                                    )}

                                    <div className="flex items-center gap-2">
                                        <div className="min-w-0 flex-1">
                                            {formType === "custom" ? (
                                                <InputCurrency
                                                    control={control}
                                                    name={`payment_values.${index}`}
                                                    errors={errors}
                                                    aria-label={`Valor da parcela ${index + 1}`}
                                                />
                                            ) : (
                                                <InputDate
                                                    name={`payment_dates.${index}`}
                                                    register={register}
                                                    errors={errors}
                                                    aria-label={`Data da parcela ${index + 1}`}
                                                />
                                            )}
                                        </div>

                                        <IconButton
                                            variant="destructive"
                                            label="Remover parcela"
                                            icon={<TrashIcon size={18} />}
                                            onClick={() =>
                                                handleRemoveInstallment(index)
                                            }
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-center text-sm text-text/70">
                            Adicione as datas de vencimento para simular.
                        </p>
                    )}

                    <div
                        className={
                            paymentDates?.length
                                ? "flex justify-end"
                                : "flex justify-center"
                        }
                    >
                        <Button
                            type="button"
                            data-form-action="add"
                            className="min-h-12 gap-2"
                            variant="link_primary"
                            size="auto"
                            onClick={handleAddInstallment}
                        >
                            <PlusCircle size={18} />
                            Adicionar parcela
                        </Button>
                    </div>
                </div>

                {hasValidResult && calculationResult && (
                    <div
                        ref={resultRef}
                        className="-mx-4 bg-white px-4 py-4"
                    >
                        <SimulationResult
                            loanAmount={resultLoanAmount}
                            totalWithInterest={formatMoney(
                                calculationResult.totalWithInterest
                            )}
                            installmentsLabel={resultInstallmentsLabel}
                            installmentValue={resultInstallmentValue}
                            totalInterest={formatMoney(
                                calculationResult.totalInterest
                            )}
                            rows={tableData}
                            headerAction={
                                <IconButton
                                    label="Abrir em tela cheia"
                                    icon={<Maximize2 size={20} />}
                                    onClick={() => setIsResultFullscreen(true)}
                                />
                            }
                        />
                    </div>
                )}

                {hasValidResult && calculationResult && isResultFullscreen && (
                    <div
                        className="fixed inset-0 z-[80] flex flex-col bg-white"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Resultado da simulação em tela cheia"
                    >
                        <div className="flex items-center justify-between gap-3 px-4 pb-2 pt-[max(1rem,env(safe-area-inset-top))]">
                            <div className="flex min-w-0 items-center gap-1">
                                <IconButton
                                    label="Fechar tela cheia"
                                    icon={<X size={22} />}
                                    onClick={() => setIsResultFullscreen(false)}
                                />
                                <h2 className="text-base font-bold text-primary">
                                    Resultado da simulação
                                </h2>
                            </div>
                            <IconButton
                                label="Compartilhar no WhatsApp"
                                icon={<Share2 size={20} />}
                                disabled={isSharingPrint}
                                onClick={() => handleSharePrint()}
                            />
                        </div>

                        <div className="flex-1 overflow-y-auto px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
                            <SimulationResult
                                showTitle={false}
                                loanDate={resultLoanDate}
                                loanAmount={resultLoanAmount}
                                totalWithInterest={formatMoney(
                                    calculationResult.totalWithInterest
                                )}
                                installmentsLabel={resultInstallmentsLabel}
                                installmentValue={resultInstallmentValue}
                                totalInterest={formatMoney(
                                    calculationResult.totalInterest
                                )}
                                rows={tableData}
                            />
                        </div>

                        <div
                            ref={fullscreenPrintRef}
                            className="pointer-events-none fixed top-0 -left-[200vw] w-screen bg-white px-4 py-4"
                            aria-hidden="true"
                        >
                            <SimulationResult
                                loanDate={resultLoanDate}
                                loanAmount={resultLoanAmount}
                                totalWithInterest={formatMoney(
                                    calculationResult.totalWithInterest
                                )}
                                installmentsLabel={resultInstallmentsLabel}
                                installmentValue={resultInstallmentValue}
                                totalInterest={formatMoney(
                                    calculationResult.totalInterest
                                )}
                                rows={tableData}
                            />
                        </div>
                    </div>
                )}

                <SimulatorActionBar>
                    {needsCustomerToLend && (
                        <InputSelect
                            control={control}
                            name="customer_id"
                            options={customerOptions}
                            placeholder="Selecione o cliente para emprestar"
                            aria-label="Cliente para emprestar"
                        />
                    )}

                    {hasValidResult ? (
                        <Button
                            key="lend"
                            size="full"
                            type="button"
                            disabled={!customerId}
                            onClick={() => handleSubmit(onSubmit)()}
                        >
                            Emprestar
                        </Button>
                    ) : (
                        <Button
                            key="simulate"
                            size="full"
                            type="button"
                            data-form-action="primary"
                            disabled={isSimulateDisabled}
                            onClick={() => handleCalculationLoan()}
                        >
                            Simular
                        </Button>
                    )}
                </SimulatorActionBar>
            </form>
        </Section>
    );
};

export default Simulator;
