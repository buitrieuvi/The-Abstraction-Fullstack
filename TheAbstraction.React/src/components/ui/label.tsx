import type * as React from 'react'
import { Label as LabelPrimitive } from 'radix-ui'

export function Label(props: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return <LabelPrimitive.Root data-slot="label" className="text-sm font-medium" {...props}/>
}
