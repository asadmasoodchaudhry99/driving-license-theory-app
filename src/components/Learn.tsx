import { useState } from 'react'
import type { Dataset } from '../types'
import type { MediaSource } from '../useProgress'
import { QuestionCard } from './QuestionCard'

interface Props {
  data: Dataset
  source: MediaSource
  revealAll: boolean
  bookmarks: Set<string>
  onBookmark: (id: string) => void
  onResult: (id: string, correct: boolean) => void
  results: Record<string, boolean>
}

export function Learn({ data, source, revealAll, bookmarks, onBookmark, onResult, results }: Props) {
  const [openTheme, setOpenTheme] = useState<string | null>(null)
  const [openChapter, setOpenChapter] = useState<string | null>(null)

  return (
    <div className="learn">
      {data.themes.map((theme) => {
        const themeOpen = openTheme === theme.name
        const done = theme.chapters
          .flatMap((c) => c.questions)
          .filter((q) => results[q.id] !== undefined).length
        return (
          <section key={theme.name} className="theme">
            <button
              className="theme-head"
              onClick={() => setOpenTheme(themeOpen ? null : theme.name)}
              aria-expanded={themeOpen}
            >
              <span className={`chev${themeOpen ? ' open' : ''}`}>▶</span>
              <span className="theme-title">{theme.name}</span>
              <span className="theme-cnt">
                {done}/{theme.questionCount}
              </span>
            </button>

            {themeOpen && (
              <div className="theme-body">
                {theme.chapters.map((chapter) => {
                  const chOpen = openChapter === chapter.id
                  const chDone = chapter.questions.filter((q) => results[q.id] !== undefined).length
                  return (
                    <div key={chapter.id} className="chapter">
                      <button
                        className="chapter-head"
                        onClick={() => setOpenChapter(chOpen ? null : chapter.id)}
                        aria-expanded={chOpen}
                      >
                        <span className={`chev sm${chOpen ? ' open' : ''}`}>▶</span>
                        <span className="chapter-title">{chapter.name}</span>
                        <span className="chapter-cnt">
                          {chDone}/{chapter.questions.length}
                        </span>
                      </button>
                      {chOpen && (
                        <div className="chapter-body">
                          {chapter.questions.map((q) => (
                            <QuestionCard
                              key={q.id}
                              question={q}
                              source={source}
                              revealAll={revealAll}
                              bookmarked={bookmarks.has(q.id)}
                              onBookmark={onBookmark}
                              onResult={onResult}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}
