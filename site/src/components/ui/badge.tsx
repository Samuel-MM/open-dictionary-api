import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-xs font-medium whitespace-nowrap',
  {
    variants: {
      variant: {
        default: 'border-line bg-raised text-ink',
        success: 'border-emerald-700/40 bg-emerald-600/10 text-emerald-800 dark:text-emerald-300',
        warning: 'border-accent/50 bg-accent/10 text-accent-ink',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

function Badge({ className, variant, ...props }: ComponentProps<'span'> & VariantProps<typeof badgeVariants>) {
  return <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
