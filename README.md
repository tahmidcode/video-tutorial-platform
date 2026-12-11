# VidLearn — Video Tutorial Platform

React + Vite frontend with an Express/MongoDB backend.

## Adding videos

Admins can add tutorials from **Admin → Add Video** using any of these sources:

- YouTube link
- Vimeo link
- Direct video file URL (MP4, WebM, OGG, etc.)
- Uploaded video file (stored in `server/uploads`, max 300 MB)

Each video can also be marked **public** or **course-restricted**.

## Learner access by course

**Admin → Learner Access** lets you assign courses (categories) to each learner or
grant full library access. Course-restricted videos are only returned to learners
who have the matching course assigned, and the check is enforced by the API.

---

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
