import type { ReactNode } from 'react'

/** The board with controls beside it, or below it on narrow screens. */
export function BoardLayout({ board, children }: { board: ReactNode; children: ReactNode }) {
  return (
    <div className="mt-6 grid gap-6 md:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="w-full max-w-[max(18rem,calc(100dvh-13rem))]">{board}</div>
      <div className="space-y-5">{children}</div>
    </div>
  )
}
