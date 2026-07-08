# UniFlow — Student Productivity Dashboard

A bilingual (English / العربية) student productivity dashboard: tasks, a Pomodoro timer, a study planner, and quick notes — in a single, dependency-free web page. Built as a front-end demo with no framework and no build step.

**Live:** https://zaidabualshaar.github.io/UniAi/

> Note: the repository is named `UniAi`, but the app is **UniFlow**.

## Features

- **Dashboard** — greeting, date, and a task/issues overview at a glance.
- **Tasks / To-do** — add tasks, track them; state persists in the browser via `localStorage`.
- **Pomodoro timer** — focus/break cycles for study sessions.
- **Study tab** — a study-notes area (persisted) and a weekly-planner section.
- **Bilingual, RTL-aware** — English (LTR) and Arabic (RTL); the layout flips direction with the language.
- **Light / dark theme** — toggle, remembered across visits.

## Tech

- Vanilla **HTML + CSS + JavaScript** — no framework, no bundler, no dependencies.
- State (theme, language, tasks, notes) stored in `localStorage`.
- Static hosting on **GitHub Pages**.

## Run locally

It's a static site — just open `index.html`, or serve the folder:

```bash
# any static server works, e.g.
python -m http.server 8000
# then open http://localhost:8000
```

## Status / honesty note

This is a **front-end demo**. Tasks, notes, theme, and language are fully working and persisted locally. The **Study Planner** section is a layout placeholder, and an AI-assist hook exists in the code but is stubbed out (no backend is wired up). There is no server or account system — everything lives in your browser.

## Author

**Zaid Abu Alshaar** (زيد أبو الشعر) — [zaid.zaiddev.com](https://zaid.zaiddev.com) · CS student, University of Petra, Amman, Jordan.
