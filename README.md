# StudySprint

A responsive study dashboard for students who want to plan tasks and run focused study sessions.

**Live demo:** https://siddharth-lohchab.github.io/study-sprint/

## Features

- Add study tasks with a subject, estimated duration and optional due date
- Edit task details and due dates, cancel edits, mark tasks complete, remove tasks and filter by status
- See completion percentage and remaining study time
- View completed tasks and remaining minutes grouped by subject
- Run, pause and reset a 25-minute focus timer
- Keep tasks in browser storage between visits
- Responsive layout, keyboard focus indicators and a custom SVG icon

## Run locally

Install Node.js 18+ for tests and Python 3 for the optional local server.

```sh
npm test
npm start
```

Open http://localhost:8080. ES modules need an HTTP server.

## Architecture

- `planner.js` contains pure validation, filtering, summary and timer formatting functions.
- `app.js` connects the planner to the DOM and browser storage.
- `style.css` provides responsive styling.
- `tests/` contains Node's built-in test-runner tests.

No accounts or server are required. Task data stays in the current browser and may be lost if site data is cleared. The timer runs while the page is open.

## Deployment

Serve the repository root with any static host. GitHub Pages can publish the root of the main branch.

## Roadmap

Add due dates, editable tasks, subject breakdowns, data export and additional accessibility checks.
