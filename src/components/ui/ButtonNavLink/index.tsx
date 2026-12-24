import { NavLink } from "react-router";
import type { ComponentProps } from "react";

type Variant =
  | "primary"
  | "link_primary"
  | "outline_primary"
  | "secondary"
  | "link_secondary"
  | "outline_secondary"
  | "destructive";

type Size = "full" | "auto";

type ButtonNavLinkProps = Omit<ComponentProps<typeof NavLink>, "className"> & {
  children: React.ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
};

const ButtonNavLink = ({
  children,
  variant = "primary",
  size = "auto",
  className = "",
  ...props
}: ButtonNavLinkProps) => {
  const classNamesBase = `${
    size === "full" ? "w-full min-h-12 rounded-md px-4 py-3 text-base font-semibold" : "w-fit min-h-10 rounded-md px-3 py-2 text-sm font-semibold"
  } inline-flex items-center justify-center gap-2 cursor-pointer transition-colors`;

  const variants: Record<Variant, string> = {
    primary: `${classNamesBase} bg-primary text-white hover:bg-primary/95`,
    outline_primary: `${classNamesBase} border border-primary text-text hover:bg-primary/95 hover:text-white`,
    link_primary: `${classNamesBase} underline text-text hover:text-text/95 hover:font-bold`,
    secondary: `${classNamesBase} bg-secondary text-primary hover:bg-secondary/95`,
    outline_secondary: `${classNamesBase} border border-secondary text-primary hover:bg-secondary/95 hover:text-primary`,
    link_secondary: `${classNamesBase} underline text-tertiary hover:text-tertiary/95 hover:font-bold`,
    destructive: `${classNamesBase} bg-red-800 text-white hover:bg-red-600`,
  };

  return (
    <NavLink
      {...props}
      className={`${className} ${variants[variant]}`}
    >
      {children}
    </NavLink>
  );
};

export default ButtonNavLink;