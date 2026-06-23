import type { Dataset } from '../types'
import type { MediaSource } from '../useProgress'
import { QuestionCard } from './QuestionCard'

interface Props {
  data: Dataset
  bookmarks: Set<string>
  source: MediaSource
  revealAll: boolean
  onBookmark: (id: string) => void
  onResult: (id: string, correct: boolean) => void
}

export function Saved({ data, bookmarks, source, revealAll, onBookmark, onResult }: Props) {
  const list = data.all.filter((q) => bookmarks.has(q.id))
  if (list.length === 0) {
    return (
      <div className="empty">
        No saved questions yet. Tap the ☆ on any question to save it here.
      </div>
    )
  }
  return (
    <div className="saved">
      <div className="count-line">{list.length} saved</div>
      {list.map((q) => (
        <QuestionCard
          key={q.id}
          question={q}
          source={source}
          revealAll={revealAll}
          bookmarked
          onBookmark={onBookmark}
          onResult={onResult}
          breadcrumb={`${q.theme} › ${q.chapter}`}
        />
      ))}
    </div>
  )
}
