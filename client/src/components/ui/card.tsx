import * as React from 'react';
import { cn } from '@/lib/utils';

type CardProps = React.HTMLAttributes<HTMLDivElement> & {
  /** Which corner gets the oversized radius; alternate 'tl' / 'br' in lists and grids. */
  corner?: 'tl' | 'br' | 'none';
};

export const Card = React.forwardRef<HTMLDivElement, CardProps>(({ className, corner = 'tl', ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'rounded-card border-[1.5px] border-border/80 bg-surface/90 shadow-frost backdrop-blur-sm',
      corner === 'tl' && 'rounded-tl-blob',
      corner === 'br' && 'rounded-br-blob',
      className,
    )}
    {...props}
  />
));
Card.displayName = 'Card';

export const CardHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('flex flex-col gap-1.5 p-6 sm:p-8', className)} {...props} />
);
export const CardTitle = ({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h3 className={cn('font-heading text-xl font-medium leading-snug', className)} {...props} />
);
export const CardDescription = ({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
  <p className={cn('text-muted-foreground', className)} {...props} />
);
export const CardContent = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('p-6 pt-0 sm:p-8 sm:pt-0', className)} {...props} />
);
export const CardFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('flex flex-wrap items-center gap-3 p-6 pt-0 sm:p-8 sm:pt-0', className)} {...props} />
);
