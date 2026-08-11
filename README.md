# Ellyn & Ramil — Digital Wedding Invitation

A reusable React, Vite, Tailwind CSS, Framer Motion, and Supabase wedding experience crafted by DreamZ.

Client content is centralized in `src/data/weddings/ellyn-ramil.ts`, while the
experience layout and motion live in `src/App.jsx` and `src/styles.css`.

## Local development

```powershell
npm install
npm run dev
```

The npm scripts invoke their local Node entry points directly so they continue
working on Windows when a parent folder contains an ampersand (`&`).

## Production checks

```powershell
npm run lint
npm run build
npm run preview
```

Copy `.env.example` to `.env.local` and provide the Supabase values when RSVP
persistence is required. The invitation still renders without Supabase, but
responses cannot be saved.
