import type { InputHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean
}

export function Input({ className, invalid = false, ...props }: InputProps) {
  return (
    <input
      className={cn(
        'h-11 w-full border bg-input px-3 font-sans text-sm text-foreground transition-colors',
        'placeholder:text-muted/60 focus-visible:border-accent',
        invalid ? 'border-danger' : 'border-line',
        className,
      )}
      aria-invalid={invalid || undefined}
      {...props}
    />
  )
}
