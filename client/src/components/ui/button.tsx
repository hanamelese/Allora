import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium tracking-wide transition-[color,background-color,box-shadow,transform] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-5 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground shadow-soft hover:bg-primary-dark hover:shadow-lift',
        secondary: 'border-[1.5px] border-white/70 bg-panel text-foreground hover:bg-panel-deep',
        outline: 'border-[1.5px] border-input bg-surface/80 text-foreground hover:bg-surface hover:shadow-soft',
        ghost: 'text-foreground hover:bg-muted',
        ai: 'bg-accent text-accent-foreground shadow-soft hover:bg-accent-dark',
        rose: 'bg-rose-dark text-white shadow-soft hover:brightness-90',
        danger: 'bg-danger text-white hover:brightness-90',
        dangerOutline: 'border-[1.5px] border-danger/50 bg-surface/80 text-danger hover:bg-danger-soft',
        link: 'text-primary underline-offset-4 hover:underline rounded-md',
      },
      size: {
        default: 'min-h-11 px-6 py-2 text-base',
        sm: 'min-h-9 px-4 py-1.5 text-sm',
        lg: 'min-h-14 px-9 py-3 text-lg',
        icon: 'h-11 w-11',
        iconSm: 'h-9 w-9 [&_svg]:size-4',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, type, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...(asChild ? {} : { type: type ?? 'button' })}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';

export { Button, buttonVariants };
