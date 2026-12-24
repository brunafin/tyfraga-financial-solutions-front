import { Controller } from "react-hook-form";
import { ChevronDown } from "lucide-react";

type Option = {
  label: string;
  value: string | number;
};

type InputSelectProps = {
  label?: string;
  name: string;
  control?: any;
  value?: string | number;
  onChange?: (value: string) => void;
  options: Option[];
  placeholder?: string;
  errors?: any;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
};

type SelectFieldProps = {
  name: string;
  value: string | number;
  onChange: (value: string) => void;
  onBlur?: () => void;
  options: Option[];
  placeholder?: string;
  disabled?: boolean;
  ariaLabel?: string;
};

const SelectField = ({
  name,
  value,
  onChange,
  onBlur,
  options,
  placeholder,
  disabled = false,
  ariaLabel,
}: SelectFieldProps) => {
  const hasValue = value !== "" && value !== undefined && value !== null;

  return (
    <div className="relative">
      <select
        name={name}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        data-form-field
        disabled={disabled}
        aria-label={ariaLabel}
        className={`input-field appearance-none pr-11 ${
          !hasValue ? "text-text/40" : ""
        }`}
      >
        {placeholder && <option value="">{placeholder}</option>}

        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <ChevronDown
        size={18}
        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-text/50"
      />
    </div>
  );
};

const InputSelect = ({
  label,
  name,
  control,
  value,
  onChange,
  options,
  placeholder,
  errors,
  disabled = false,
  className = "",
  "aria-label": ariaLabel,
}: InputSelectProps) => {
  return (
    <label className={`flex flex-col gap-2 ${disabled ? "opacity-50" : ""} ${className || "w-full"}`}>
      {label && <span className="input-label">{label}</span>}

      {control ? (
        <Controller
          name={name}
          control={control}
          defaultValue=""
          render={({ field }) => (
            <SelectField
              name={field.name}
              value={field.value ?? ""}
              onChange={field.onChange}
              onBlur={field.onBlur}
              options={options}
              placeholder={placeholder ?? "Selecione..."}
              disabled={disabled}
              ariaLabel={ariaLabel}
            />
          )}
        />
      ) : (
        <SelectField
          name={name}
          value={value ?? ""}
          onChange={(nextValue) => onChange?.(nextValue)}
          options={options}
          placeholder={placeholder}
          disabled={disabled}
          ariaLabel={ariaLabel ?? label}
        />
      )}

      {errors?.[name] && (
        <span className="input-error">
          {errors[name].message}
        </span>
      )}
    </label>
  );
};

export default InputSelect;
