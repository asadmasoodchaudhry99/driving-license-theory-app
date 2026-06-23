import { useCallback, useEffect, useState } from 'react'

export type MediaSource = 'online' | 'local'
export type Theme = 'dark' | 'light'

export interface ProgressRecord {
  /** map of questionId -> last result: true=correct, false=wrong */
  results: Record<string, boolean>
  /** set of bookmarked question ids */
  bookmarks: string[]
  mediaSource: MediaSource
  theme: Theme
}

const KEY = 'dt-progress-v1'

function load(): ProgressRecord {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const p = JSON.parse(raw) as Partial<ProgressRecord>
      return {
        results: p.results ?? {},
        bookmarks: p.bookmarks ?? [],
        mediaSource: p.mediaSource ?? 'online',
        theme: p.theme ?? 'dark',
      }
    }
  } catch {
    /* ignore */
  }
  return { results: {}, bookmarks: [], mediaSource: 'online', theme: 'dark' }
}

export function useProgress() {
  const [progress, setProgress] = useState<ProgressRecord>(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(progress))
    } catch {
      /* storage full / unavailable — ignore */
    }
  }, [progress])

  const recordResult = useCallback((id: string, correct: boolean) => {
    setProgress((p) => ({ ...p, results: { ...p.results, [id]: correct } }))
  }, [])

  const toggleBookmark = useCallback((id: string) => {
    setProgress((p) => {
      const has = p.bookmarks.includes(id)
      return {
        ...p,
        bookmarks: has ? p.bookmarks.filter((x) => x !== id) : [...p.bookmarks, id],
      }
    })
  }, [])

  const setMediaSource = useCallback((mediaSource: MediaSource) => {
    setProgress((p) => ({ ...p, mediaSource }))
  }, [])

  const setTheme = useCallback((theme: Theme) => {
    setProgress((p) => ({ ...p, theme }))
  }, [])

  const resetProgress = useCallback(() => {
    setProgress((p) => ({ ...p, results: {} }))
  }, [])

  return { progress, recordResult, toggleBookmark, setMediaSource, setTheme, resetProgress }
}
