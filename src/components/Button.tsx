import type { ComponentProps } from 'react'

export function Button(props: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      {...props}
      className="rounded-md border border-muted bg-surface px-3 py-2 hover:border-accent hover:text-accent disabled:pointer-events-none disabled:opacity-50"
    />
  )
}
