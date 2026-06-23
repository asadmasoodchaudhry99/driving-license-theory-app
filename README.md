# German Driving Theory — Learn & Exam

A React + TypeScript study app for the **TÜV/DEKRA German driving theory** questions
(English), with the original **images and videos** rendered inline.

Question data comes from
[github.com/yowmamasita/driving-theory](https://github.com/yowmamasita/driving-theory)
— 2,413 questions across 10 topics and 74 chapters, 769 with images and 251 with videos.

## Features

- **Learn** — browse by topic → chapter, answer each question interactively, get instant
  correct/wrong feedback with the official explanation. Images and videos shown inline.
- **Exam** — draws a random set (default 30) and scores it by the real Class B rules:
  pass requires ≤ 10 error points and fewer than two wrongly answered 5-point questions.
  Includes a full answer review.
- **Saved** — bookmark questions (★) for a focused revision list.
- **Search** across question text, options, IDs and explanations.
- **Study mode** toggle to reveal all answers at once.
- **Progress** (attempts, correct count, bookmarks) saved in `localStorage`.
- **Mobile-first**, responsive, dark theme.

## Getting started

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

```bash
npm run build      # production build into dist/
npm run preview    # preview the production build
```

## Media: online vs local

Open **⚙ Settings** in the app to choose a media source:

- **Online** (default) — images and videos stream from the original source URLs in the
  dataset. Works immediately, no extra download. Requires an internet connection.
- **Local** — uses the repo's `images/` and `videos/` folders. To use this offline, copy
  those two folders from the source repo into this project's `public/` directory:

  ```
  public/
    images/   ← from yowmamasita/driving-theory
    videos/   ← from yowmamasita/driving-theory
    driving_theory_questions.json   (already included)
  ```

## Data

`public/driving_theory_questions.json` is loaded at runtime and normalized in
`src/types.ts`. To update the question bank, replace that file with a newer copy from the
source repo — the app adapts automatically.

## Notes

This is a study aid built on openly published exam questions. Always verify against the
current official catalogue before sitting the real exam, as it is revised periodically.
