import type { ButtonHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'outline'
}

export function Button({ className, type = 'button', variant = 'primary', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'h-11 cursor-pointer border transition-colors disabled:cursor-not-allowed disabled:opacity-60',
        variant === 'primary' &&
          'border-accent bg-accent font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-on-accent hover:border-accent-hover hover:bg-accent-hover',
        variant === 'outline' &&
          'border-line bg-transparent font-medium text-foreground hover:border-line-strong',
        className,
      )}
      {...props}
    />
  )
}
