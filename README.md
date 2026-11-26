# Samuel Ndirangu: Portfolio

Personal portfolio for Samuel Ndirangu, Software Developer and AI Specialist (Nairobi, Kenya).
Dark dashboard layout with a 3D network background, interactive skills and projects, an AI
Evaluation Lab demo, a local portfolio assistant and a downloadable CV.

Built with React 19, TypeScript, Tailwind CSS v4 and Lucide icons.

## Run it

```bash
npm install
npm run dev        # local development at http://localhost:5173
npm run build      # type-check and build to dist/ for any static host (Netlify, Vercel, GitHub Pages)
```

`npm run build:standalone` also produces single-file versions:

- `dist-standalone/index.html`: one self-contained file with the CV embedded. Open it in a browser or upload it anywhere.
- `dist-standalone/hosted/`: the same page with the CV PDF beside it, for hosts that serve several files.

## Edit the content

Everything visitors read lives in two files:

| File | What it holds |
| --- | --- |
| `src/data/portfolio.ts` | Profile, contact links, navigation, metrics, about text, skills, AI expertise, platforms, experience, projects, assistant settings |
| `src/data/evaluations.ts` | The three sample tasks, responses, sample ratings and rationales in the Evaluation Lab |

The assistant reads from `portfolio.ts`, so it updates automatically.

Things to set when you have them:

- **Photo**: put an image in `public/` and set `profile.avatarUrl` (for example `'/samuel.jpg'`). Until then a plain initials placeholder is shown.
- **CV**: the Download CV buttons serve `public/Samuel_Ndirangu_CV.pdf`. To update it, replace that file (or change `profile.cv` if you rename it), then rebuild.
- **Project screenshots**: set `image` on a project (for example `'/smart-farm.png'`). Until then an interface mockup with sample content is shown, and the card says "Image is a mockup".
- **Project links**: add entries to a project's `links` (GitHub or live demo).
- **Project status**: `status` is `'completed'`, `'in-development'` or `'concept'`.
- **Experience**: edit the `experience` array (`organization` and `period` are optional). Education, certification and referees are in `education`, `certifications` and `referees`.

## The portfolio assistant

The assistant answers from the portfolio data only, in the browser, with no API calls
(`src/assistant/`). Questions about things the portfolio doesn't cover (rates, personal
details, unlisted technologies and so on) get "that information isn't in the portfolio"
rather than a guess.

To connect a real AI model later:

1. Rename `api/assistant.example.ts` to `api/assistant.ts` (works as a Vercel function; adapt for other hosts).
2. Set `ANTHROPIC_API_KEY` in your host's environment variables. The key stays on the server.
3. Set `assistantConfig.mode = 'remote'` in `src/data/portfolio.ts`.

If the endpoint fails, the assistant falls back to local answers. Never put an API key in frontend code.

## Project structure

```
src/
  data/            portfolio.ts, evaluations.ts (all editable content)
  assistant/       knowledge base, matching engine, local/remote providers
  components/
    layout/        sidebar, top bar, mobile menu
    sections/      Overview, About, Skills, Projects (+ interface mockups), AI Expertise, Experience, Contact
    lab/           Evaluation Lab
    assistant/     floating assistant widget
    background/    3D network scene
    ui/            icons, section shell, modal, toasts, CV button
  lib/             hooks, CV loader, download helper, safe rich-text renderer
api/               example serverless function for a future AI backend
scripts/           single-file build
```

## Technical notes

- **Animations** use CSS transitions and keyframes with small React hooks rather than Framer
  Motion. **The 3D background** is a lightweight Canvas 2D renderer (perspective camera, rotating
  wireframe polyhedra, linked nodes, particles) rather than Three.js. Both packages were
  unavailable in the build environment. If you prefer them, `npm install framer-motion three`:
  the scene is isolated in `components/background/NetworkScene.tsx` and section reveals in
  `useReveal` (`lib/hooks.ts`), so each can be swapped in one place.
- The 3D scene pauses off-screen and in background tabs, caps the frame rate at 48 fps and the
  pixel ratio at 1.5, uses fewer elements on phones and low-power devices, draws one still frame
  under `prefers-reduced-motion`, and falls back to a static gradient without canvas.
- The contact form doesn't pretend to send anything: it opens the visitor's own email app with the
  message filled in, or copies the message.
- No analytics, visitor counts, reviews or testimonials are included.
