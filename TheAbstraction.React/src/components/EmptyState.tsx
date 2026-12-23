import type * as React from 'react'
import { FiImage } from 'react-icons/fi'

export function EmptyState({ title, detail, action }: { title: string; detail: string; action?: React.ReactNode }) {
  return <div className="social-empty"><span><FiImage/></span><h2>{title}</h2><p>{detail}</p>{action}</div>
}
