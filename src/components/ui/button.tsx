import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#9E0B22] text-white shadow-sm hover:bg-[#7E081B] dark:bg-[#C81E37] dark:hover:bg-[#a6182d]",
        secondary:
          "bg-[#00D285] text-[#0D261C] shadow-sm hover:bg-[#00b874] font-bold",
        accent:
          "bg-[#1D1313] text-white shadow-sm hover:bg-[#332222]",
        outline:
          "border border-[#E5D8D3] bg-white text-[#1D1313] hover:bg-[#F6ECE9] dark:border-[#352629] dark:bg-[#1D1517] dark:text-[#FAF4F2] dark:hover:bg-[#2C1E21]",
        ghost:
          "text-[#4A3B3B] hover:bg-[#F6ECE9] dark:text-stone-200 dark:hover:bg-[#2C1E21]",
        destructive:
          "bg-[#DC2626] text-white shadow-sm hover:bg-red-700",
        success:
          "bg-[#00A86B] text-white shadow-sm hover:bg-emerald-700",
        link: "text-[#9E0B22] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8.5 rounded-md px-3 text-xs",
        lg: "h-11 rounded-xl px-6 text-base",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { buttonVariants };
