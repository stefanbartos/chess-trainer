import type { Chess } from 'chessops/chess'
import type { Move } from 'chessops/types'
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { parseTypedMove } from '../chess/notation'
import { Button } from './Button'

interface Props {
  position: Chess
  onMove: (move: Move) => void
  disabled?: boolean
}

export function MoveInput({ position, onMove, disabled }: Props) {
  const { t } = useTranslation()
  const id = useId()
  const [text, setText] = useState('')
  const [invalid, setInvalid] = useState(false)

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (disabled) return
        const move = parseTypedMove(position, text)
        setInvalid(!move)
        if (move) {
          setText('')
          onMove(move)
        }
      }}
    >
      <label htmlFor={id} className="font-semibold">
        {t('moveInput.label')}
      </label>
      <div className="mt-1 flex gap-2">
        <input
          id={id}
          value={text}
          onChange={(event) => {
            setText(event.target.value)
            setInvalid(false)
          }}
          aria-invalid={invalid}
          aria-describedby={`${id}-hint`}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          className="w-full min-w-0 rounded-md border border-muted bg-surface px-3 py-2"
        />
        <Button type="submit">{t('moveInput.play')}</Button>
      </div>
      <p id={`${id}-hint`} className="mt-1 text-sm text-muted">
        {t('moveInput.hint')}
      </p>
      <p role="alert" className="text-sm font-semibold">
        {invalid && t('moveInput.invalid')}
      </p>
    </form>
  )
}
