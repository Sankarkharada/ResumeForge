# ResumeForge

A free, private, browser-based resume builder. Eight templates, a live A4 preview, a readiness checklist, and PDF export with selectable text. No backend, no account, no paid services.

## Features

- Dashboard: create, rename, duplicate, delete, import/export (JSON), completion progress, last-edited time
- Editor: split view (form + live A4 preview); Edit/Preview toggle on small screens
- Sections: personal info (+ optional photo), experience, education, projects, skills, certifications, achievements, languages, volunteer, publications, interests, custom sections
- Eight templates sharing one data model: Modern Professional, ATS Classic, Minimalist, Corporate Executive, Creative Professional, Fresher / Student, Technical Resume, Elegant Professional
- Customization: colour, font, font/heading size, line and section spacing, margins, drag-and-drop section order, hide/show sections, reset
- Checklist: completeness percentage, per-item warnings and fixes, ATS Classic recommendation. It is a checklist, **not** an ATS score
- Auto-save to localStorage, manual save (button or Ctrl/Cmd+S), demo resume on first run
- Light and dark themes

## Quick start (Windows 10/11, macOS, Linux)

Requires [Node.js](https://nodejs.org) 18.18 or newer (check with `node -v`).

```bash
npm install
npm run dev
```

Open the localhost address printed in the terminal (usually http://localhost:5173).

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run unit tests (Vitest) |
| `npm run lint` | Run ESLint |
| `npm run format` | Format with Prettier |

`npm install` creates `package-lock.json`. Commit it so deployments install identical versions.

## How it works

Templates are built once in `src/templates/engine.jsx` from four primitives (view, text, link, image). `src/preview/htmlPrimitives.jsx` draws them as HTML for the live preview; `src/pdf/pdfPrimitives.jsx` maps the same primitives to `@react-pdf/renderer` for export. Both outputs use the same blocks and the same page-break rule, which is why the preview and the PDF match.

```
src/
  components/ ui, common, layout, dashboard, editor
  data/       templates, field configs, zod schemas, defaults, demo resume
  hooks/      useLocalStorage, useAutoSave, useMediaQuery, ...
  pages/      Landing, Dashboard, Templates, ResumeEditor, NotFound
  pdf/        react-pdf document + primitives (lazy-loaded)
  preview/    HTML primitives, paginated preview, thumbnails
  store/      zustand stores (resumes, theme), persisted to localStorage
  templates/  layout engine shared by preview and PDF
  utils/      ats checker, validator, pagination, pdf generator, ...
```

## Known limitations

- PDFs use the built-in Helvetica, Times and Courier fonts so text stays selectable with no font downloads. These cover Western European characters only. Other scripts (for example Devanagari or Telugu) are replaced with `?` in the PDF.
- **Print resume** opens the generated PDF in a new tab; press Ctrl+P there. Allow pop-ups for the site.
- Data lives in this browser only. Clearing site data deletes resumes; use **Export JSON** for backups.
- Layouts are single-column (with a header band, chips, or timeline styling). There are no side-column layouts, which keeps pagination and the PDF exact.

## Deploy to Vercel (free)

1. Create a GitHub repository and push:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/<your-username>/resumeforge.git
   git push -u origin main
   ```
2. Go to https://vercel.com, sign in with GitHub, choose **Add New > Project**, and import the repository.
3. Settings (auto-detected from `vercel.json`): Framework **Vite**, Install `npm install`, Build `npm run build`, Output `dist`. No environment variables are needed.
4. Click **Deploy**. `vercel.json` rewrites all routes to `index.html`, so refreshing `/dashboard` or `/editor/...` works.

Netlify also works: build `npm run build`, publish `dist`, and add a `public/_redirects` file containing `/*  /index.html  200`.

## License

MIT
