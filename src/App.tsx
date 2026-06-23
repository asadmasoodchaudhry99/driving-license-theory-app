import { useEffect, useMemo, useState } from 'react'
import { useData } from './useData'
import { useProgress } from './useProgress'
import { Learn } from './components/Learn'
import { Search } from './components/Search'
import { Exam } from './components/Exam'
import { Saved } from './components/Saved'
import { AllQuestions } from './components/AllQuestions'

type View = 'learn' | 'all' | 'exam' | 'saved'

export default function App() {
  const { data, loading, error } = useData()
  const { progress, recordResult, toggleBookmark, setMediaSource, setTheme, resetProgress } =
    useProgress()
  const [view, setView] = useState<View>('learn')
  const [query, setQuery] = useState('')
  const [revealAll, setRevealAll] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const bookmarkSet = useMemo(() => new Set(progress.bookmarks), [progress.bookmarks])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', progress.theme)
  }, [progress.theme])

  const stats = useMemo(() => {
    if (!data) return { total: 0, seen: 0, correct: 0 }
    const ids = Object.keys(progress.results)
    return {
      total: data.all.length,
      seen: ids.length,
      correct: ids.filter((id) => progress.results[id]).length,
    }
  }, [data, progress.results])

  return (
    <div className="app">
      <header className="top">
        <div className="top-inner">
          <div className="brand">
            <div className="sign" aria-hidden>
              B
            </div>
            <div>
              <h1>Driving Theory</h1>
              <div className="sub">
                {loading
                  ? 'Loading questions…'
                  : data
                  ? `${stats.total.toLocaleString()} questions · ${stats.seen} attempted · ${stats.correct} correct`
                  : 'Failed to load'}
              </div>
            </div>
            <button
              className="gear"
              onClick={() => setTheme(progress.theme === 'dark' ? 'light' : 'dark')}
              aria-label={progress.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={progress.theme === 'dark' ? 'Light mode' : 'Dark mode'}
            >
              {progress.theme === 'dark' ? '☀' : '☾'}
            </button>
            <button className="gear" onClick={() => setSettingsOpen((s) => !s)} aria-label="Settings">
              ⚙
            </button>
          </div>

          {settingsOpen && (
            <div className="settings">
              <div className="setting-row">
                <span>Appearance</span>
                <div className="seg">
                  <button
                    className={progress.theme === 'dark' ? 'on' : ''}
                    onClick={() => setTheme('dark')}
                  >
                    Dark
                  </button>
                  <button
                    className={progress.theme === 'light' ? 'on' : ''}
                    onClick={() => setTheme('light')}
                  >
                    Light
                  </button>
                </div>
              </div>
              <div className="setting-row" style={{ marginTop: 12 }}>
                <span>Media source</span>
                <div className="seg">
                  <button
                    className={progress.mediaSource === 'online' ? 'on' : ''}
                    onClick={() => setMediaSource('online')}
                  >
                    Online
                  </button>
                  <button
                    className={progress.mediaSource === 'local' ? 'on' : ''}
                    onClick={() => setMediaSource('local')}
                  >
                    Local
                  </button>
                </div>
              </div>
              <p className="hint">
                Online streams images &amp; videos from the original source. Local expects the repo's{' '}
                <code>images/</code> and <code>videos/</code> folders copied into{' '}
                <code>public/</code>.
              </p>
              <button className="ghost danger" onClick={resetProgress}>
                Reset attempt history
              </button>
            </div>
          )}

          <nav className="tabs">
            <button className={view === 'learn' ? 'on' : ''} onClick={() => setView('learn')}>
              Learn
            </button>
            <button className={view === 'all' ? 'on' : ''} onClick={() => setView('all')}>
              All
            </button>
            <button className={view === 'exam' ? 'on' : ''} onClick={() => setView('exam')}>
              Exam
            </button>
            <button className={view === 'saved' ? 'on' : ''} onClick={() => setView('saved')}>
              Saved {progress.bookmarks.length > 0 && <em>{progress.bookmarks.length}</em>}
            </button>
          </nav>

          {(view === 'learn' || view === 'all') && (
            <div className="searchbox">
              <input
                type="search"
                placeholder="Search questions, topics, keywords…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoComplete="off"
              />
              {query && (
                <button className="clr" onClick={() => setQuery('')} aria-label="Clear">
                  ×
                </button>
              )}
              {view === 'learn' && (
                <button
                  className={`reveal-toggle${revealAll ? ' on' : ''}`}
                  onClick={() => setRevealAll((r) => !r)}
                  title="Reveal all answers"
                >
                  {revealAll ? 'Answers shown' : 'Answers hidden'}
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      <main className="wrap">
        {error && (
          <div className="empty">
            Couldn't load the question data ({error}). Make sure{' '}
            <code>public/driving_theory_questions.json</code> exists.
          </div>
        )}

        {data && view === 'learn' && (
          <>
            {query.trim() ? (
              <Search
                data={data}
                query={query}
                source={progress.mediaSource}
                revealAll={revealAll}
                bookmarks={bookmarkSet}
                onBookmark={toggleBookmark}
                onResult={recordResult}
              />
            ) : (
              <Learn
                data={data}
                source={progress.mediaSource}
                revealAll={revealAll}
                bookmarks={bookmarkSet}
                onBookmark={toggleBookmark}
                onResult={recordResult}
                results={progress.results}
              />
            )}
          </>
        )}

        {data && view === 'all' && (
          <AllQuestions
            data={data}
            query={query}
            source={progress.mediaSource}
            bookmarks={bookmarkSet}
            onBookmark={toggleBookmark}
            onResult={recordResult}
          />
        )}

        {data && view === 'exam' && (
          <Exam data={data} source={progress.mediaSource} onResult={recordResult} />
        )}

        {data && view === 'saved' && (
          <Saved
            data={data}
            bookmarks={bookmarkSet}
            source={progress.mediaSource}
            revealAll={revealAll}
            onBookmark={toggleBookmark}
            onResult={recordResult}
          />
        )}

        <footer>
          Question data from{' '}
          <a href="https://github.com/yowmamasita/driving-theory" target="_blank" rel="noreferrer">
            github.com/yowmamasita/driving-theory
          </a>{' '}
          (TÜV/DEKRA questions, published openly). Study aid only — verify against the current
          official catalogue before your exam.
        </footer>
      </main>
    </div>
  )
}
