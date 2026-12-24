interface OverdueAlertIconProps {
  size?: number;
  className?: string;
  "aria-label"?: string;
  "aria-hidden"?: boolean;
}

const OverdueAlertIcon = ({
  size = 18,
  className = "",
  "aria-label": ariaLabel,
  "aria-hidden": ariaHidden,
}: OverdueAlertIconProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={`block shrink-0 self-center text-red-500 ${className}`}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
    >
      <path
        d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"
        fill="currentColor"
      />
      <path
        d="M12 9v4"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
      <path
        d="M12 17h.01"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
    </svg>
  );
};

export default OverdueAlertIcon;
