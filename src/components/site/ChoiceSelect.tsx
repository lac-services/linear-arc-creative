'use client'

import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'

/**
 * A dropdown whose list opens inside its own field, so it never spills out of the form card.
 * A visually hidden native <select> carries the value, so form validation and FormData keep working.
 */
export function ChoiceSelect({ id, name, options, placeholder = 'Choose one' }: { id: string; name: string; options: string[]; placeholder?: string }) {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState('')
  const [active, setActive] = useState(0)
  const selectRef = useRef<HTMLSelectElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const listId = useId()

  useEffect(() => {
    if (!open) return
    const off = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false)
    }

    document.addEventListener('pointerdown', off)

    return () => document.removeEventListener('pointerdown', off)
  }, [open])

  const choose = (v: string) => {
    setValue(v)
    setOpen(false)
    const s = selectRef.current

    if (s) {
      s.value = v
      s.dispatchEvent(new Event('change', { bubbles: true }))
    }
  }

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!open) {
        setActive(Math.max(0, options.indexOf(value)))
        setOpen(true)

        return
      }

      const step = e.key === 'ArrowDown' ? 1 : -1

      setActive(a => (a + step + options.length) % options.length)
    } else if ((e.key === 'Enter' || e.key === ' ') && open) {
      e.preventDefault()
      choose(options[active])
    } else if (e.key === 'Escape' && open) {
      e.preventDefault()
      setOpen(false)
    }
  }

  return (
    <div className={`la-cs ${open ? 'open' : ''}`} ref={wrapRef}>
      <select
        ref={selectRef}
        id={id}
        name={name}
        required
        defaultValue=''
        className='la-cs-native'
        tabIndex={-1}
        aria-hidden='true'
        onFocus={() => document.getElementById(`${id}-btn`)?.focus()}
      >
        <option value=''>{placeholder}</option>
        {options.map(o => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <button
        type='button'
        id={`${id}-btn`}
        className='la-cs-btn'
        role='combobox'
        aria-haspopup='listbox'
        aria-labelledby={`${id}-label`}
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        onClick={() => {
          setActive(Math.max(0, options.indexOf(value)))
          setOpen(o => !o)
        }}
        onKeyDown={onKey}
      >
        <span className={value ? '' : 'ph'}>{value || placeholder}</span>
        <svg viewBox='0 0 24 24' width='18' height='18' aria-hidden='true'>
          <path d='M6 9l6 6 6-6' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' />
        </svg>
      </button>
      {open && (
        <ul className='la-cs-list' role='listbox' id={listId}>
          {options.map((o, i) => (
            <li
              key={o}
              id={`${listId}-${i}`}
              role='option'
              aria-selected={o === value}
              className={`${i === active ? 'act' : ''} ${o === value ? 'sel' : ''}`}
              onPointerEnter={() => setActive(i)}
              onClick={() => choose(o)}
            >
              {o}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
