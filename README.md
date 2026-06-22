<p align="center">
	<img src="./public/favicon.ico" alt="favicon" width="48" height="48" />
</p>

# Synpase — Frontend (React + Vite)

Overview
--------
This repository contains the frontend for the Synpase web app. It's a React application scaffolded with Vite and styled with Tailwind CSS. The app uses Firebase for authentication and includes a small API service layer in `src/services/api.js`.

Frontend highlights
-------------------
- Framework: React (JSX) with Vite (fast dev server + HMR)
- Styling: Tailwind CSS
- Auth: Firebase (see `src/services/firebase.js`)
- Entry: `src/main.jsx` -> `src/App.jsx`

File structure (frontend)
-------------------------

Root notable files and folders:

- `index.html` — Vite entry HTML
- `package.json` — scripts & dependencies
- `vite.config.js` — Vite config
- `tailwind.config.js` — Tailwind config
- `src/`
	- `main.jsx` — app bootstrap
	- `App.jsx` — top-level React component
	- `index.css`, `App.css` — global styles
	- `assets/` — static assets
	- `components/` — UI components
		- `Navbar.jsx`
		- `PredictionCard.jsx`
		- `ProtectedRoute.jsx`
		- `UploadCard.jsx`
	- `pages/` — routed pages
		- `Analytics.jsx`, `Dashboard.jsx`, `History.jsx`, `Login.jsx`
	- `context/`
		- `AuthContext.jsx` — auth provider and hooks
	- `services/`
		- `api.js` — API helpers
		- `firebase.js` — Firebase initialization

Quick start — Clone and run locally
-----------------------------------

Prerequisites:

- Node.js (recommended >= 16 or 18)
- npm or yarn

Commands:

```
git clone <repo-url>
cd synapse-frontend
npm install
npm run dev
```

This starts the Vite dev server (default port 5173). Open the URL printed in the terminal to view the app.

Production build
----------------

```
npm run build
npm run preview
```

Environment & configuration
---------------------------

- Firebase config lives in `src/services/firebase.js`. Before running the app, ensure Firebase credentials are set either directly in that file or via environment variables according to your team's configuration.
- If the project integrates any backend endpoints, check `src/services/api.js` for base URLs and auth flows.

Notes for contributors
----------------------

- Code style follows the existing ESLint and Prettier setup. Run linters locally if configured in `package.json`.
- To add a new page, create a file in `src/pages/` and register its route inside `App.jsx` or the routing module in use.

Where to look next
------------------
- App bootstrap: `src/main.jsx`
- Authentication logic: `src/context/AuthContext.jsx` and `src/services/firebase.js`
- API interactions: `src/services/api.js`

If you'd like, I can also:
- Add a small developer checklist to this README (env vars, Firebase steps)
- Create an example `.env.example` for local configuration

Thank you — the updated README is in [README.md](README.md).
