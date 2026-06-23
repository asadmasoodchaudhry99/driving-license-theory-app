import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { normalize, type Dataset, type RawQuestion } from './types'

interface DataState {
  data: Dataset | null
  loading: boolean
  error: string | null
}

const DataContext = createContext<DataState>({ data: null, loading: true, error: null })

export function DataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DataState>({ data: null, loading: true, error: null })

  useEffect(() => {
    let cancelled = false
    fetch(`${import.meta.env.BASE_URL}driving_theory_questions.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json() as Promise<RawQuestion[]>
      })
      .then((raw) => {
        if (cancelled) return
        setState({ data: normalize(raw), loading: false, error: null })
      })
      .catch((e) => {
        if (cancelled) return
        setState({ data: null, loading: false, error: String(e?.message || e) })
      })
    return () => {
      cancelled = true
    }
  }, [])

  return <DataContext.Provider value={state}>{children}</DataContext.Provider>
}

export function useData() {
  return useContext(DataContext)
}
