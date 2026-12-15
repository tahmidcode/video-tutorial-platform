# VidLearn — Video Tutorial Platform

A full-stack learning platform for publishing and watching video tutorials. Admins can add videos from multiple sources, organise them into courses, and control exactly which learners can access each course.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)

---

## Overview

VidLearn is a video tutorial platform with two roles:

- **Learners** can browse the tutorial library, watch videos, bookmark tutorials, and access course-restricted content they are enrolled in.
- **Administrators** can manage videos, upload or link content from multiple sources, organise videos into courses, and grant course access to individual learners.

Course access is enforced by the backend API, not only by the user interface.

---

## Features

### Video Management

- Add videos from **YouTube**, **Vimeo**, **direct video URLs**, or by **uploading a file** (up to 300 MB).
- Edit video metadata, thumbnails, category, publishing status, and featured status.
- Paginated, searchable, sortable admin video table with draft/published/unpublished states.
- Admin dashboard statistics for videos, drafts, featured content, and categories.

### Learner Access Control

- Assign courses (categories) to individual learners from **Admin → Learner Access**.
- Grant **full library access** to selected learners.
- Mark each video as **public** or **course-restricted**.
- Restricted videos, direct video lookups, and saved-video lists are filtered server-side.
- Access changes take effect on the next request — no re-login required.

### Learner Experience

- Browse and search the video library by category.
- Watch YouTube, Vimeo, direct-link, and uploaded videos in a unified player.
- Bookmark tutorials to a personal saved-videos list.
- Responsive neumorphic UI with light/dark theme support.

### Authentication & Profiles

- Learner registration and login with JWT authentication.
- Separate administrator login with role-based authorisation.
- Passwords hashed with bcrypt.
- Automatic default-admin seeding on first server start.
- Welcome email sent on registration (with a simulation mode when SMTP is not configured).
- Learners and administrators can upload a profile picture and edit their display name from **My Profile**.
- Profile pictures are compressed in the browser and stored in MongoDB, so they persist on Vercel and other serverless hosts.

### White Labelling

- Admins can rebrand the platform from **Admin → White Label**: application name, tagline, logo, and accent colour.
- Branding is stored in MongoDB and applied instantly across the sidebar, navbar, page title, auth screens, and welcome emails.
- Each buyer/client deployment can have its own branding without code changes.
- `BRAND_NAME`, `BRAND_TAGLINE`, `BRAND_LOGO`, and `BRAND_ACCENT` provide deployment-level defaults before the first admin login.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite 8, React Router 7 |
| Styling | Tailwind CSS 4, Bootstrap Icons |
| Animation | Framer Motion |
| Backend | Node.js, Express 5 |
| Database | MongoDB |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| File Uploads | Multer |
| Email | Nodemailer |

---

## Getting Started

### Prerequisites

- **Node.js** 18 or newer
- **npm**
- A running **MongoDB** instance (local or Atlas)

### 1. Clone the repository

```bash
git clone https://github.com/tahmidcode/video-tutorial-platform.git
cd video-tutorial-platform
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example file and fill in your values:

```bash
cp .env.example .env
```

> On Windows PowerShell, use `Copy-Item .env.example .env`.

At minimum, set `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.

### 4. Seed sample data (optional)

```bash
npm run seed
```

This creates sample categories and tutorial videos in the configured database.

### 5. Run the application

Run the frontend and backend together:

```bash
npm run start:all
```

Or run them separately:

```bash
npm run server   # Express API on http://localhost:4000
npm run dev      # Vite frontend on http://localhost:5173
```

### 6. Sign in as admin

Open `http://localhost:5173/admin` and use the `ADMIN_EMAIL` / `ADMIN_PASSWORD` values from your `.env` file.

---

## Environment Variables

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Express server port | `4000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017` |
| `DB_NAME` | Database name | `video-tutorial-platform` |
| `JWT_SECRET` | Secret used to sign JWT tokens | long random string |
| `ADMIN_EMAIL` | Default administrator email | `admin@example.com` |
| `ADMIN_PASSWORD` | Default administrator password | strong password |
| `BRAND_NAME` | Default white-label platform name | `VidLearn` |
| `BRAND_TAGLINE` | Default white-label tagline | `Learn. Build. Grow.` |
| `BRAND_LOGO` | Optional default logo URL (admins can upload one in the UI) | `https://cdn.example.com/logo.png` |
| `BRAND_ACCENT` | Optional default hex accent colour | `#b4532a` |
| `VITE_API_URL` | API base URL used by the frontend (use `/api`) | `/api` |
| `CORS_ORIGINS` | Comma-separated frontend origins allowed to call the API | `http://localhost:5173,https://your-frontend.example.com` |
| `EMAIL_HOST` | SMTP host | `smtp.gmail.com` |
| `EMAIL_PORT` | SMTP port | `587` |
| `EMAIL_USER` | SMTP username | `you@gmail.com` |
| `EMAIL_PASS` | SMTP password / app password | app password |
| `EMAIL_FROM` | Sender name and address | `"VidLearn" <no-reply@example.com>` |

> `EMAIL_USER` and `EMAIL_PASS` may be left empty to run in simulation/preview mode.

---

## Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run server` | Start the Express API with nodemon |
| `npm run start:all` | Run frontend and backend concurrently |
| `npm run seed` | Seed sample categories and videos |
| `npm run build` | Create a production frontend build |
| `npm run preview` | Preview the production build |

---

## Project Structure

```text
video-tutorial-platform/
├── public/                  # Static assets
├── server/                  # Express backend
│   ├── config/              # MongoDB connection
│   ├── middleware/          # JWT authentication & authorisation
│   ├── routes/              # Auth, videos, categories, users, uploads
│   ├── services/            # Email service
│   ├── utils/               # Course access helpers
│   ├── uploads/             # Uploaded videos (gitignored)
│   ├── seed.js              # Sample data seeder
│   └── server.js            # API entry point
├── src/                     # React frontend
│   ├── assets/              # Images
│   ├── components/          # Shared UI components
│   ├── context/             # Auth and theme providers
│   ├── pages/               # Application pages
│   ├── services/            # Axios API client
│   ├── utils/               # Video source helpers
│   ├── App.jsx              # Routes and layout
│   └── main.jsx             # React entry point
├── .env.example
├── package.json
└── vite.config.js
```

---

## Access Control Model

Each learner document stores:

- `courses` — an array of course/category IDs the learner has taken.
- `accessAll` — a boolean that grants access to the entire library.

Each video stores:

- `accessType` — `public` (default) or `course`.

A learner may view a video when **any** of the following is true:

1. The video is public, or
2. The learner has `accessAll` enabled, or
3. The video is course-restricted and its category is in the learner's `courses` list.

These rules are applied consistently when listing videos, fetching a single video, and loading saved videos.

---

## API Reference

### Authentication

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Register a learner |
| `POST` | `/api/auth/login` | Log in as a learner or admin |
| `GET` | `/api/auth/me` | Get the current authenticated account |

### Videos

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/videos` | Public | List videos visible to the current visitor |
| `GET` | `/api/videos/:id` | Public | Get a single accessible video |
| `POST` | `/api/videos` | Admin | Add a video |
| `PUT` | `/api/videos/:id` | Admin | Update a video |
| `DELETE` | `/api/videos/:id` | Admin | Delete a video |
| `GET` | `/api/videos/admin/list` | Admin | Paginated video management list |
| `GET` | `/api/videos/admin/stats` | Admin | Dashboard statistics |
| `PATCH` | `/api/videos/:id/featured` | Admin | Toggle featured status |
| `PATCH` | `/api/videos/:id/status` | Admin | Change publishing status |

### Categories, Learners & Uploads

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/categories` | Public | List categories/courses |
| `GET` | `/api/user/saved-videos` | Learner | Get saved tutorials |
| `POST` | `/api/user/saved-videos/:videoId` | Learner | Toggle a saved tutorial |
| `GET` | `/api/user/admin/users` | Admin | List learners and course access |
| `PUT` | `/api/user/admin/users/:id` | Admin | Update a learner's courses and access |
| `POST` | `/api/upload/video` | Admin | Upload a video file |

---

## Video Sources

| Source | Requirements |
| --- | --- |
| YouTube | Watch, share, embed, live, or Shorts URL |
| Vimeo | Vimeo video URL |
| Direct Link | A direct URL to an `.mp4`, `.webm`, `.ogg`, `.mov`, `.m4v`, `.mkv`, or `.avi` file |
| Upload | MP4, WebM, OGG, MOV, MKV, or AVI — maximum 300 MB |

Uploaded files are stored in `server/uploads` and served from `/uploads`. The folder is excluded from version control.

> For production deployments with ephemeral filesystems, use external object storage (for example S3, Cloudflare R2, or Cloudinary) and store the resulting URL in the video record.

---

## Deployment (Vercel)

The frontend and backend deploy together as **one Vercel project with two services**, configured in `vercel.json`:

| Service | Root | Framework | Public route |
| --- | --- | --- | --- |
| `frontend` | `.` | Vite | every path except `/api/*` |
| `backend` | `server/` | Express | `/api/*` |

Vercel builds each service separately and serves both from one domain, so the frontend can call the API at the relative path `/api` with no CORS setup. `server/server.js` exports the Express app and connects to MongoDB lazily on the first request.

### Deploy steps

1. Import the repository at [vercel.com/new](https://vercel.com/new), or link it with the CLI:

   ```bash
   npm i -g vercel
   vercel link
   vercel deploy --prod
   ```

2. In **Project → Settings → Environment Variables**, add the backend variables (they are shared by both services):

   ```text
   MONGODB_URI=...
   DB_NAME=video-tutorial-platform
   JWT_SECRET=...
   ADMIN_EMAIL=...
   ADMIN_PASSWORD=...
   EMAIL_HOST=...
   EMAIL_PORT=...
   EMAIL_USER=...
   EMAIL_PASS=...
   EMAIL_FROM=...
   ```

   You do **not** need to set `VITE_API_URL`: the frontend falls back to the same-origin `/api`, which is where the `backend` service is routed. Never point it at `localhost` in production. Optionally set `VITE_API_URL=/api` explicitly.

3. Redeploy after changing environment variables (`VITE_*` values are read at build time).

### Local development

```bash
npm run dev      # Vite on :5173, proxies /api to :4000
npm run server   # Express on :4000
```

Or run both services exactly as Vercel does with `vercel dev`.

### Vercel limitations

- **File uploads are disabled on Vercel.** Serverless functions cap request bodies at 4.5 MB and have a read-only filesystem, so `POST /api/upload/video` returns `501`. Use a direct video URL or external object storage (Vercel Blob, S3, Cloudflare R2, Cloudinary) instead.
- `express.static()` is ignored on Vercel, so files previously written to `server/uploads` are not served. Existing upload records pointing at `/uploads/...` will not resolve after migrating.
- Each service runs as a Vercel Function on Fluid compute. Set a MongoDB Atlas connection string and make sure your Atlas IP access list allows Vercel (or use `0.0.0.0/0`).


## Security Notes

- Never commit your `.env` file. Only `.env.example` should be tracked.
- Use a long, random `JWT_SECRET` in production.
- Change the default admin password before deploying.
- The API restricts administrative endpoints to the `admin` role.
- Configure CORS origins in `server/server.js` for your deployed frontend domain.

---

## Contributing

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/my-feature`.
3. Commit your changes: `git commit -m "Add my feature"`.
4. Push the branch: `git push origin feature/my-feature`.
5. Open a pull request.

---

## License

No license has been specified for this repository. Add a `LICENSE` file if you intend to distribute or open-source the project.
