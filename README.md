# Bride & Groom — Sample Digital Wedding Invitation

A reusable React, Vite, Tailwind CSS, Framer Motion, and Supabase wedding experience crafted by DreamZ.

All editable wedding content and asset references are centralized in `src/data/wedding.ts`, while the
experience layout and motion live in `src/App.jsx` and `src/styles.css`.

The photographs under `src/assets/sample-wedding/` are temporary demonstration
assets. Replace them through the imports at the top of `src/data/wedding.ts`.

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
