import { type ReactNode, useEffect, useRef, useState } from 'react'
import { useStore } from '../lib/store'
import { t } from '../strings'

export const wrap = 'mx-auto w-full max-w-[640px] px-4'
export const box = 'flex flex-col gap-2.5 rounded-xl border-2 border-ink p-3'
export const h1 = 'min-w-0 flex-1 font-display text-[24px] leading-none font-bold uppercase'
export const h2 = 'font-display text-[22px] leading-tight font-bold uppercase'
export const hint = 'text-[14px] font-semibold'

const buttonBase =
  'flex min-h-[48px] items-center justify-center rounded-[10px] border-2 px-4 py-3 text-center leading-tight font-bold'

/** Solid black for the main action, outlined for a second one, red outline for a destructive one. */
export const button = {
  primary: `${buttonBase} border-ink bg-ink text-paper`,
  secondary: `${buttonBase} border-ink bg-paper text-ink`,
  danger: `${buttonBase} border-over bg-paper text-over`,
}

/** One outlined box split by dividers; the selected option is black with white text. */
export function Segmented<T extends string>(props: {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}) {
  return (
    <div role="group" aria-label={props.label} className="flex overflow-hidden rounded-lg border-2 border-ink bg-paper">
      {props.options.map((option, i) => {
        const selected = option.value === props.value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => props.onChange(option.value)}
            className={
              'min-h-[42px] min-w-0 flex-1 px-1.5 py-2 text-[16px] leading-tight font-bold [overflow-wrap:anywhere] ' +
              (i > 0 ? 'border-l-2 border-ink ' : '') +
              (selected ? 'bg-ink text-paper' : 'bg-transparent')
            }
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

/** Like the segmented selector, for more options than fit on one row. */
export function Choices<T extends string>(props: {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  columns?: 1 | 2
}) {
  return (
    <div role="group" aria-label={props.label} className={`grid gap-1.5 ${props.columns === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
      {props.options.map((option) => {
        const selected = option.value === props.value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => props.onChange(option.value)}
            className={
              'min-h-[44px] min-w-0 rounded-lg border-2 border-ink px-2 py-2 text-[16px] leading-tight font-bold ' +
              (selected ? 'bg-ink text-paper' : 'bg-paper text-ink')
            }
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

/** The 13 px bold uppercase label used above a group of controls. */
export const fieldLabel = 'text-[13px] font-bold uppercase'

/** A 13 px bold uppercase label above a 46 px field. */
export function TextField(props: {
  label: string
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  inputMode?: 'text' | 'decimal' | 'numeric'
  maxLength?: number
  placeholder?: string
}) {
  return (
    <label className="flex min-w-0 flex-col gap-0.5 text-[13px] font-bold uppercase">
      {props.label}
      <input
        type="text"
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        onBlur={props.onBlur}
        inputMode={props.inputMode}
        maxLength={props.maxLength}
        placeholder={props.placeholder}
        autoComplete="off"
        className="h-[46px] w-full min-w-0 rounded-lg border-2 border-ink bg-paper p-2 text-[18px] font-semibold normal-case placeholder:text-ink placeholder:opacity-100"
      />
    </label>
  )
}

/** A destructive button that needs a second tap within three seconds. */
export function ConfirmButton(props: { label: string; confirmLabel: string; onConfirm: () => void; className?: string }) {
  const [armed, setArmed] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  return (
    <button
      type="button"
      className={`${button.danger} ${props.className ?? ''}`}
      onClick={() => {
        clearTimeout(timer.current)
        if (armed) {
          setArmed(false)
          props.onConfirm()
          return
        }
        setArmed(true)
        timer.current = setTimeout(() => setArmed(false), 3000)
      }}
    >
      {armed ? props.confirmLabel : props.label}
    </button>
  )
}

/** A small pill in the header. It fills red when a write to the phone fails; a tap retries. */
export function SaveStatus() {
  const failed = useStore((s) => s.saveFailed)
  const retry = useStore((s) => s.retrySave)
  return (
    <button
      type="button"
      role="status"
      onClick={retry}
      className={
        'shrink-0 rounded-full border-2 px-2.5 py-[3px] text-[13px] font-semibold ' +
        (failed ? 'border-over bg-over text-paper' : 'border-ink bg-paper text-ink')
      }
    >
      {failed ? t.saveFailed : t.saved}
    </button>
  )
}

/** The white sticky header with the heavy bottom rule. */
export function TopBar(props: { children: ReactNode; sticky?: boolean; headerRef?: React.Ref<HTMLElement> }) {
  return (
    <header
      ref={props.headerRef}
      className={`${props.sticky ? 'sticky top-0 z-10 ' : ''}border-b-[3px] border-ink bg-paper pt-2.5 pb-2`}
    >
      <div className={`${wrap} flex flex-col gap-2`}>{props.children}</div>
    </header>
  )
}
