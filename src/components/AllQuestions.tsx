import { useEffect, useMemo, useRef, useState } from 'react'
import type { Dataset } from '../types'
import type { MediaSource } from '../useProgress'
import { QuestionCard } from './QuestionCard'

interface Props {
  data: Dataset
  query: string
  source: MediaSource
  bookmarks: Set<string>
  onBookmark: (id: string) => void
  onResult: (id: string, correct: boolean) => void
}

const BATCH = 25

/**
 * Cram view: one flat list of every question with answers already revealed.
 * No topic/chapter drilling. Narrow with the topic dropdown or the search box.
 * Questions load in batches as you scroll so large lists stay smooth on mobile.
 */
export function AllQuestions({ data, query, source, bookmarks, onBookmark, onResult }: Props) {
  const [topic, setTopic] = useState<string>('all')
  const [revealAll, setRevealAll] = useState(true)
  const [shown, setShown] = useState(BATCH)
  const sentinel = useRef<HTMLDivElement | null>(null)

  const list = useMemo(() => {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean)
    return data.all.filter((q) => {
      if (topic !== 'all' && q.theme !== topic) return false
      if (terms.length) {
        const hay = (
          q.text + ' ' + q.options.map((o) => o.text).join(' ') + ' ' + q.id + ' ' + q.comment
        ).toLowerCase()
        if (!terms.every((t) => hay.includes(t))) return false
      }
      return true
    })
  }, [data, topic, query])

  // Reset how many are shown whenever the filter or search changes.
  useEffect(() => {
    setShown(BATCH)
  }, [topic, query])

  // Auto-load more as the sentinel scrolls into view.
  useEffect(() => {
    const el = sentinel.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setShown((s) => Math.min(s + BATCH, list.length))
        }
      },
      { rootMargin: '600px 0px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [list.length])

  return (
    <div className="all-view">
      <div className="all-bar">
        <select value={topic} onChange={(e) => setTopic(e.target.value)} className="topic-select">
          <option value="all">All topics ({data.all.length})</option>
          {data.themes.map((t) => (
            <option key={t.name} value={t.name}>
              {t.name} ({t.questionCount})
            </option>
          ))}
        </select>
        <span className="count-line">
          {list.length.toLocaleString()} question{list.length === 1 ? '' : 's'}
        </span>
        <button
          className={`reveal-toggle${revealAll ? ' on' : ''}`}
          onClick={() => setRevealAll((r) => !r)}
        >
          {revealAll ? 'Answers shown' : 'Answers hidden'}
        </button>
      </div>

      {list.length === 0 ? (
        <div className="empty">No questions match your filter.</div>
      ) : (
        <>
          {list.slice(0, shown).map((q) => (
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
          {shown < list.length && (
            <div ref={sentinel} className="loading-more">
              Loading more… ({list.length - shown} left)
            </div>
          )}
        </>
      )}
    </div>
  )
}
