# AI Tutor — Intelligent Learning Platform

A responsive, interactive EdTech web application built with **React**, **React Router**, **Tailwind CSS**, and **Lucide Icons**, featuring a cohesive **Midnight Theme** (`#080D1A`, `#10182A`, `#151F33`, `#648CFF`, `#9B87FF`).

## Features

- **Home Dashboard (`/`)**: Personalized greeting, live topic search bar, three mode launch cards (Beginner, Practice, Test), learning progress overview, recently studied topics, 7-day daily activity chart, and rotating motivational quotes.
- **Beginner Mode (`/beginner`)**: Enter any custom concept or select from 15 curated topics across 5 subjects. Step-by-step tutor explanations, highlighted key definitions & takeaways, real-world examples, **"Simplify this further"**, **"Give me an example"**, and **"Continue Learning"** progression.
- **Practice Mode (`/practice`)**: Subject/topic filters, Easy/Medium/Hard difficulty levels, multiple-choice & short-answer problems, on-demand hints, instant evaluation, detailed explanations, and live session/global accuracy tracking.
- **Test Mode (`/test`)**: Quiz configuration panel (Subject, Topic, Difficulty, 5/10/15/20 Questions, MCQ/Mixed), single-question interactive quiz runner with navigation palette, timer, progress bar, submission confirmation modal, and a full results dashboard with topic-wise breakdown and review explanations.
- **Profile & Settings (`/profile`)**: Editable student profile, synced learning statistics & recent test history, Midnight accent theme presets, layout/study toggles, and future AI backend configuration placeholder.

## Project Structure

```text
src/
├── components/
│   ├── common/
│   │   └── UIPrimitives.jsx
│   ├── Layout.jsx
│   └── Sidebar.jsx
├── context/
│   └── LearningContext.jsx
├── data/
│   ├── curriculumData.js
│   └── questionBank.js
├── pages/
│   ├── BeginnerPage.jsx
│   ├── HomePage.jsx
│   ├── PracticePage.jsx
│   ├── ProfilePage.jsx
│   └── TestPage.jsx
├── services/
│   └── aiTutorService.js
├── App.jsx
├── index.css
└── main.jsx
```

## Getting Started

> Requires **Node.js (v18+ LTS)** and **npm**.

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
```

## Connecting a Real AI Backend

All AI tutor features are currently powered by curated local sample data in `src/data/` through `src/services/aiTutorService.js`. Replace or extend the async functions in `src/services/aiTutorService.js` (`generateBeginnerLesson`, `simplifyLessonStep`, `generateStepExample`, `generatePracticeQuestions`, `generateTestQuiz`) with calls to your LLM API endpoint when ready.
