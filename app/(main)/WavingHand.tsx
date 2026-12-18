'use client'

import { useEffect, useReducer } from 'react'

import styles from './Headline.module.css'

export function WavingHand() {
  // Restart just the emoji's animation, keeping the button and its focus stable.
  const [waveId, greet] = useReducer((id: number) => id + 1, 0)

  useEffect(() => {
    if (document.readyState === 'complete') {
      greet()
      return
    }

    window.addEventListener('load', greet, { once: true })
    return () => window.removeEventListener('load', greet)
  }, [])

  return (
    <button
      type="button"
      className={styles.wave}
      aria-label="挥手打招呼"
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') greet()
      }}
      onClick={greet}
    >
      <span
        key={waveId}
        className={waveId ? styles.greeting : undefined}
        aria-hidden="true"
      >
        👋
      </span>
    </button>
  )
}
