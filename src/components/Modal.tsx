import { type ReactNode, useEffect, useId, useRef } from 'react'

interface Props {
  title: string
  /** Gets the value of the pressed button, or '' when dismissed with Escape. */
  onClose: (value: string) => void
  /** Buttons with a `value`; pressing one closes the dialog. */
  children: ReactNode
}

/** Opens when mounted. Unmount it in `onClose`. */
export function Modal({ title, onClose, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal()
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onClose={(event) => onClose(event.currentTarget.returnValue)}
      className="m-auto max-w-[min(28rem,calc(100dvw-2rem))] rounded-xl border border-line bg-surface p-5 text-ink backdrop:bg-black/50"
    >
      <form method="dialog">
        <h2 id={titleId} className="text-xl font-semibold">
          {title}
        </h2>
        {children}
      </form>
    </dialog>
  )
}
