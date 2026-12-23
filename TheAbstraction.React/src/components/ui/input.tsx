import type * as React from 'react'
import { cn } from '@/lib/utils'

export function Input({ className, ...props }: React.ComponentProps<'input'>) {
  return <input data-slot="input" className={cn('h-10 w-full rounded-lg border border-input bg-white px-3 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm', className)} {...props}/>
}
