import { useMemo, useState } from 'react'
import type { Dataset } from '../types'
import type { MediaSource } from '../useProgress'
import { QuestionCard } from './QuestionCard'

interface Props {
  data: Dataset
  query: string
  source: MediaSource
  revealAll: boolean
  bookmarks: Set<string>
  onBookmark: (id: string) => void
  onResult: (id: string, correct: boolean) => void
}

const BATCH = 30

export function Search({ data, query, source, revealAll, bookmarks, onBookmark, onResult }: Props) {
  const [shown, setShown] = useState(BATCH)

  const matches = useMemo(() => {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean)
    if (!terms.length) return []
    return data.all.filter((q) => {
      const hay = (
        q.text +
        ' ' +
        q.options.map((o) => o.text).join(' ') +
        ' ' +
        q.id +
        ' ' +
        q.comment
      ).toLowerCase()
      return terms.every((t) => hay.includes(t))
    })
  }, [data, query])

  if (!query.trim()) return null

  if (matches.length === 0) {
    return <div className="empty">No questions match “{query}”.</div>
  }

  return (
    <div className="search-results">
      <div className="count-line">
        {matches.length} question{matches.length > 1 ? 's' : ''} match “{query}”
      </div>
      {matches.slice(0, shown).map((q) => (
        <QuestionCard
          key={q.id}
          question={q}
          source={source}
          revealAll={revealAll}
          bookmarked={bookmarks.has(q.id)}
          onBookmark={onBookmark}
          onResult={onResult}
          breadcrumb={`${q.theme} › ${q.chapter}`}
        />
      ))}
      {shown < matches.length && (
        <button className="more" onClick={() => setShown((s) => s + BATCH)}>
          Show more ({matches.length - shown} left)
        </button>
      )}
    </div>
  )
}
