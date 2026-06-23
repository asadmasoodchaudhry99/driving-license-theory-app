// Shapes coming straight from driving_theory_questions.json
export interface RawOption {
  letter: string
  text: string
}

export interface RawQuestion {
  theme_number: string
  theme_name: string
  chapter_number: string
  chapter_name: string
  question_id: string
  question_number: string
  points: string // e.g. "4 Points"
  question_text: string
  options: RawOption[]
  correct_answers: RawOption[]
  comment: string
  image_urls: string[]
  local_image_paths: string[]
  video_urls: string[]
  local_video_paths: string[]
  url: string
}

// Normalized shapes used throughout the app
export interface Option {
  letter: string
  text: string
  correct: boolean
}

export interface Question {
  id: string
  theme: string
  chapter: string
  chapterNo: string
  points: number
  text: string
  options: Option[]
  /** Correct answers as plain strings (covers type-in numeric questions with no options). */
  answerTexts: string[]
  /** True when the question has no multiple-choice options (free / numeric answer). */
  typeIn: boolean
  comment: string
  imageUrls: string[]
  localImages: string[]
  videoUrls: string[]
  localVideos: string[]
  sourceUrl: string
}

export interface Chapter {
  id: string
  no: string
  name: string
  questions: Question[]
}

export interface Theme {
  name: string
  number: string
  chapters: Chapter[]
  questionCount: number
}

export interface Dataset {
  themes: Theme[]
  all: Question[]
  byId: Record<string, Question>
}

function parsePoints(p: string): number {
  const m = /(\d+)/.exec(p || '')
  return m ? parseInt(m[1], 10) : 3
}

export function normalize(raw: RawQuestion[]): Dataset {
  const all: Question[] = raw.map((q) => {
    const correctSet = new Set(
      q.correct_answers.map((c) => `${c.letter} ${c.text}`.trim())
    )
    const options: Option[] = (q.options || []).map((o) => ({
      letter: o.letter.replace(/\.$/, ''),
      text: o.text,
      correct: correctSet.has(`${o.letter} ${o.text}`.trim()),
    }))
    return {
      id: q.question_id,
      theme: q.theme_name,
      chapter: q.chapter_name,
      chapterNo: q.chapter_number,
      points: parsePoints(q.points),
      text: q.question_text,
      options,
      answerTexts: q.correct_answers.map((c) => c.text || c.letter),
      typeIn: options.length === 0,
      comment: q.comment || '',
      imageUrls: q.image_urls || [],
      localImages: q.local_image_paths || [],
      videoUrls: q.video_urls || [],
      localVideos: q.local_video_paths || [],
      sourceUrl: q.url || '',
    }
  })

  const themeMap = new Map<string, Theme>()
  const chapterMap = new Map<string, Chapter>()

  for (const q of all) {
    let theme = themeMap.get(q.theme)
    if (!theme) {
      theme = { name: q.theme, number: '', chapters: [], questionCount: 0 }
      themeMap.set(q.theme, theme)
    }
    const chapKey = `${q.theme}::${q.chapter}`
    let chapter = chapterMap.get(chapKey)
    if (!chapter) {
      chapter = { id: chapKey, no: q.chapterNo, name: q.chapter, questions: [] }
      chapterMap.set(chapKey, chapter)
      theme.chapters.push(chapter)
    }
    chapter.questions.push(q)
    theme.questionCount++
  }

  const byId: Record<string, Question> = {}
  for (const q of all) byId[q.id] = q

  return { themes: Array.from(themeMap.values()), all, byId }
}
