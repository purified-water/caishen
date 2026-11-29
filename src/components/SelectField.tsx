import type { ComponentPropsWithoutRef } from "react";
import { ChevronDown } from "lucide-react";

type SelectFieldProps = ComponentPropsWithoutRef<"select"> & {
  wrapperClassName?: string;
};

export function SelectField({
  children,
  className = "",
  wrapperClassName = "",
  ...props
}: SelectFieldProps) {
  return (
    <div className={`relative min-w-0 ${wrapperClassName}`}>
      <select
        {...props}
        className={`block w-full appearance-none rounded-xl border border-slate-300 bg-white py-2.5 pl-3 pr-10 text-sm text-slate-800 transition-colors focus:border-red-600 focus:outline-none ${className}`}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
        size={16}
      />
    </div>
  );
}
