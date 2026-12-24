import type { ReactNode } from "react";

type InputDateProps = {
    label?: string;
    name: string;
    register: any;
    errors?: any;
    watch?: any;
    disabled?: boolean;
    labelAction?: ReactNode;
    "aria-label"?: string;
};

const InputDate = ({
    label,
    name,
    register,
    errors,
    watch,
    disabled,
    labelAction,
    "aria-label": ariaLabel,
}: InputDateProps) => {
    const value = watch?.(name);
    const inputId = `date-${name}`;

    const formatToBR = (date?: string) => {
        if (!date) return "";
        return new Date(date).toLocaleDateString("pt-BR");
    };

    return (
        <div className={`flex w-full flex-col gap-2 ${disabled ? "opacity-50" : ""}`}>
            {(label || labelAction) && (
                <div className={`flex items-center justify-between gap-2 ${labelAction ? "min-h-10" : ""}`}>
                    {label ? (
                        <label htmlFor={inputId} className="input-label">
                            {label}
                        </label>
                    ) : (
                        <span />
                    )}
                    {labelAction}
                </div>
            )}

            <input
                id={inputId}
                type="date"
                data-form-field
                disabled={disabled}
                aria-label={ariaLabel ?? label}
                {...register(name)}
                className="input-field"
            />

            {/* Exibição em formato brasileiro */}
            {value && (
                <span className="text-text/60 text-sm">
                    Data: {formatToBR(value)}
                </span>
            )}

            {errors?.[name] && (
                <span className="input-error">
                    {errors[name].message}
                </span>
            )}
        </div>
    );
};

export default InputDate;
