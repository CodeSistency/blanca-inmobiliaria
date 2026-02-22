import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "nav";
    size?: "sm" | "md" | "lg" | "icon";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = "primary", size = "md", ...props }, ref) => {
        return (
            <button
                ref={ref}
                className={cn(
                    "inline-flex items-center justify-center rounded-xs font-semibold uppercase tracking-wider transition-colors disabled:opacity-50 disabled:pointer-events-none ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-remax-blue ring-offset-2",
                    {
                        "bg-remax-red text-white hover:bg-remax-red-dark shadow-sm hover:shadow-md transition-all duration-300": variant === "primary",
                        "bg-remax-blue text-white hover:bg-remax-blue-dark shadow-sm hover:shadow-md transition-all duration-300": variant === "secondary",
                        "border border-gray-300 bg-transparent hover:bg-gray-50 text-gray-800": variant === "outline",
                        "hover:bg-gray-100 text-gray-700 hover:text-remax-blue": variant === "ghost",
                        "bg-transparent text-gray-700 hover:text-remax-blue font-bold px-0 uppercase tracking-widest text-sm relative after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 hover:after:w-full after:bg-remax-blue after:transition-all after:duration-300": variant === "nav",
                        "bg-red-500 text-white hover:bg-red-600": variant === "danger",
                        "h-10 py-2 px-4 text-sm": size === "md",
                        "h-8 px-3 text-xs": size === "sm",
                        "h-12 px-8 text-base": size === "lg",
                        "h-10 w-10 p-2": size === "icon",
                    },
                    className
                )}
                {...props}
            />
        );
    }
);
Button.displayName = "Button";

export { Button };
