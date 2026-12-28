<!-- markdownlint-disable MD033 MD041 -->

<p align="center">
  <img src="docs/logo.svg" width="112" height="112" alt="TallyClone logo" />
</p>

<h1 align="center">TallyClone</h1>

<p align="center">
  A full-stack, Tally.so-inspired form builder — build forms block by block, brand them with covers, logos and design tokens, publish a share link, and collect submissions in real time.
</p>

<p align="center">
  Built with Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui and Supabase (Postgres, Auth, Storage and row-level security).
</p>

<p align="center">
  <a href="#"><img src="https://img.shields.io/badge/Watch_on_YouTube-FF0000?style=for-the-badge&logo=youtube&logoColor=white" alt="Watch on YouTube" /></a>
  <a href="https://www.figma.com/design/kCxky6lr67Q1EiYzFoWGCW/Tally---Form-builder-SaaS-UI--Community-?node-id=0-1&amp;t=hVD04wH624YAYSee-1"><img src="https://img.shields.io/badge/Figma_Design-F24E1E?style=for-the-badge&logo=figma&logoColor=white" alt="Figma Design" /></a>
  <a href="https://docs.google.com/document/d/1AVnk4yZzzogUsXtAqCSA9Xer5PXNjbeLtyQNZ9D4zi4/edit?usp=sharing"><img src="https://img.shields.io/badge/Project_Prompts_%26_Documentation-4285F4?style=for-the-badge&logo=googledocs&logoColor=white" alt="Project Prompts &amp; Documentation" /></a>
</p>

<p align="center">
  <a href="https://nextjs.org"><img src="https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 16" /></a>
  <a href="https://react.dev"><img src="https://img.shields.io/badge/React-19-087ea4?style=flat-square&logo=react&logoColor=white" alt="React 19" /></a>
  <a href="https://www.typescriptlang.org"><img src="https://img.shields.io/badge/TypeScript-5-3178c6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5" /></a>
  <a href="https://supabase.com"><img src="https://img.shields.io/badge/Supabase-Postgres_%2B_Auth-3ecf8e?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" /></a>
  <a href="https://tailwindcss.com"><img src="https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" /></a>
</p>

---

## 📸 Screenshots

<p align="center">
  <img src="docs/screenshots/dashboard.png" alt="TallyClone dashboard" width="100%" />
</p>

<p align="center"><em>Dashboard — workspace sidebar, form cards with live submission counts, and quick actions.</em></p>

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/editor.png" alt="Form editor" width="100%" />
      <p align="center"><em>Form editor — block-by-block editing with autosave, logo, cover and design controls.</em></p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/public-form.png" alt="Public form" width="100%" />
      <p align="center"><em>Public form — clean, Tally-inspired layout that renders your branding and design.</em></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/templates.png" alt="Template gallery" width="100%" />
      <p align="center"><em>Template gallery — starter forms you can preview and clone in one click.</em></p>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/feature-requests.png" alt="Feature requests" width="100%" />
      <p align="center"><em>Feature requests — submit ideas, vote and discuss with comments.</em></p>
    </td>
  </tr>
</table>

---

## ✨ Features

### 🛠️ Form builder
- **16 block types** — statement, short answer, long text, email, number, phone, URL, date, date range, multiple choice, checkboxes, dropdown, rating, file upload, calculator and hidden field.
- **Autosaving editor** — title, description and every block save automatically with a live save indicator; reorder, duplicate or delete blocks, toggle required fields and edit options/placeholders inline.
- **Publish workflow** — keep forms as drafts, publish to get a share link, close to stop accepting submissions and reopen later.

### 🎨 Branding & design
- **Logo and cover image uploads** stored in Supabase Storage with MIME-type and size validation (PNG, JPG, WebP, GIF; 2 MB logo / 5 MB cover), live preview, one-click replace and remove.
- **Design options** — accent, background and text colors with presets and a custom color picker, four font styles, three button shapes, three layouts (left aligned, centered, card) and three cover heights.
- **WYSIWYG preview** — the editor canvas is themed live, and the Preview dialog renders the exact public form, including logo, cover and layout.
- **Public form page** (`/r/[slug]`) — anonymous visitors can view and submit; required-field validation, optional redirect after submit, share tab with embed options and view tracking.

### 📊 Workspace & collaboration
- **Multi-workspace** support with switcher, workspace slugs and cookie-persisted active workspace.
- **Members & roles** — owner, admin, editor and viewer permissions enforced in Postgres; email invitations with shareable accept links, resend/revoke and role changes.
- **Submissions** — per-form summary and submissions tabs with response details, completion stats, views and delete.
- **Trash** — soft-delete forms, restore them, permanently delete one or empty the whole trash.
- **Discover Pro** — plan comparison and upgrade/downgrade (Free / Pro) per workspace.
- **Custom domains** — add a domain, get DNS instructions, verify the CNAME record and attach it to forms.
- **Settings** — profile, workspace name, language and notification preferences; account deletion.

### 🧭 Product & support pages
- **Templates** — categorized starter templates with previews and one-click "Use template".
- **Global search** — fast command-style search across forms and pages.
- **Feature requests** — post ideas, vote, comment and follow status from *Under review* to *Shipped*.
- **Help center** — get-started guide, how-to guides, and a contact support form.
- **What's new & Roadmap** — changelog entries and public roadmap.

### 🔐 Security
- **Row-level security on all 17 tables** (55 policies) using `private` schema security-definer helpers so policies never recurse.
- **Storage policies** restrict logo/cover uploads and deletes to editors of the owning form.
- **Submissions via RPC only** (`submit_form`, `save_partial_submission`) so anonymous users never get table write access.
- **Secrets stay out of git** — `.env*` is ignored; `.env.example` contains placeholders only; the service-role key is used exclusively in server actions.

---

## 🧱 Built With

<p>
  <a href="https://nextjs.org"><img src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js" /></a>
  <a href="https://react.dev"><img src="https://img.shields.io/badge/React-087ea4?style=for-the-badge&logo=react&logoColor=white" alt="React" /></a>
  <a href="https://www.typescriptlang.org"><img src="https://img.shields.io/badge/TypeScript-3178c6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" /></a>
  <a href="https://tailwindcss.com"><img src="https://img.shields.io/badge/Tailwind_CSS-06b6d4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" /></a>
  <a href="https://ui.shadcn.com"><img src="https://img.shields.io/badge/shadcn%2Fui-000000?style=for-the-badge&logo=shadcnui&logoColor=white" alt="shadcn/ui" /></a>
  <a href="https://base-ui.com"><img src="https://img.shields.io/badge/Base_UI-1a6fe0?style=for-the-badge" alt="Base UI" /></a>
  <a href="https://supabase.com"><img src="https://img.shields.io/badge/Supabase-3ecf8e?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" /></a>
  <a href="https://lucide.dev"><img src="https://img.shields.io/badge/Lucide-f56565?style=for-the-badge&logo=lucide&logoColor=white" alt="Lucide" /></a>
  <a href="https://zod.dev"><img src="https://img.shields.io/badge/Zod-3e67b1?style=for-the-badge&logo=zod&logoColor=white" alt="Zod" /></a>
  <a href="https://sonner.emilkowal.ski"><img src="https://img.shields.io/badge/Sonner-000000?style=for-the-badge&logo=sonner&logoColor=white" alt="Sonner" /></a>
</p>

| Technology | How it's used |
| --- | --- |
| **Next.js 16 (App Router)** | Server Components, Server Actions, Cache Components / PPR, `proxy.ts` session middleware, route handlers. |
| **React 19** | Client components for the editor, dialogs, forms and optimistic UI. |
| **TypeScript 5** | End-to-end typing, including generated Supabase database types. |
| **Tailwind CSS v4** | Styling and theme tokens (in `app/globals.css`), also used to theme public forms per design settings. |
| **shadcn/ui + Base UI** | Accessible component primitives: Dialog, Select, DropdownMenu, ToggleGroup, Tabs, Switch, Field, Sonner and more. |
| **Supabase** | Postgres schema with migrations, Auth (cookie sessions via `@supabase/ssr`), Storage bucket for logos/covers, and RLS. |
| **Lucide** | Icon set across the app. |
| **Zod** | Input validation in server actions and the design/asset rules. |
| **Sonner** | Toast notifications for saves, uploads, errors and confirmations. |

---

## 🧰 Tools Used

<p>
  <a href="https://claude.com/claude-code"><img src="https://img.shields.io/badge/Claude_Code-D97757?style=for-the-badge&logo=claude&logoColor=white" alt="Claude Code" /></a>
  <a href="https://supabase.com/docs/guides/cli"><img src="https://img.shields.io/badge/Supabase_CLI-3ecf8e?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase CLI" /></a>
  <a href="https://git-scm.com"><img src="https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white" alt="Git" /></a>
  <a href="https://github.com"><img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub" /></a>
  <a href="https://nodejs.org"><img src="https://img.shields.io/badge/Node.js-5FA04E?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" /></a>
  <a href="https://www.npmjs.com"><img src="https://img.shields.io/badge/npm-CB3837?style=for-the-badge&logo=npm&logoColor=white" alt="npm" /></a>
  <a href="https://eslint.org"><img src="https://img.shields.io/badge/ESLint-4B32C3?style=for-the-badge&logo=eslint&logoColor=white" alt="ESLint" /></a>
</p>

- **Claude Code** — AI pair-programming assistant used during development (UI implementation, Supabase wiring, testing and docs).
- **Supabase CLI** — managed the local migration files, pushed them to the hosted project and generated `lib/supabase/database.types.ts`.
- **Git & GitHub** — version control and remote repository hosting.
- **npm, Node.js, ESLint** — dependency management, runtime and linting.

---

## 🚀 Getting Started

### Prerequisites

- **Node.js 20+** and npm
- A **Supabase** project (hosted, or local via the Supabase CLI with Docker)
- The **Supabase CLI** (`npx supabase@latest` works without a global install)

### 1. Clone and install

```bash
git clone https://github.com/AdritoAshraf/tallyclone.git
cd tallyclone
npm install
```

### 2. Configure environment variables

Copy the example file and fill in your own Supabase values:

```powershell
Copy-Item .env.example .env.local
```

```bash
cp .env.example .env.local
```

| Variable | Where to find it |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Dashboard → Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Dashboard → Project Settings → API → anon/publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Dashboard → Project Settings → API → service_role key (server-only — never expose it to the browser or commit it) |

### 3. Apply the database migrations

The schema, RLS policies, seed content and storage bucket live in `supabase/migrations` (see [`supabase/README.md`](supabase/README.md) for the full schema reference).

**Hosted project:**

```bash
npx supabase@latest login
npx supabase@latest link --project-ref <your-project-ref>
npx supabase@latest db push --remote
```

**Local Supabase (Docker required):**

```bash
npx supabase@latest start
npx supabase@latest db reset
```

If you use the local stack, point `NEXT_PUBLIC_SUPABASE_URL` / keys at the values printed by `supabase start`.

### 4. Regenerate types (optional, after schema changes)

```bash
npx supabase@latest gen types typescript --linked --schema public > lib/supabase/database.types.ts
```

> Use a bash-style shell (or Git Bash on Windows) for the redirect so the file is written as UTF-8.

### 5. Configure Auth

In **Supabase Dashboard → Authentication → URL Configuration** set:

- **Site URL:** `http://localhost:3000`
- **Redirect URLs:** `http://localhost:3000/auth/callback`

### 6. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), create an account, and your first workspace is created automatically.

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

---

## 📁 Project Structure

```text
app/
  (app)/            Dashboard pages: home, workspace, form detail, members, domains,
                    settings, pro, search, trash, templates, what's new, roadmap,
                    feature requests, help center
  (auth)/           Login and signup
  (editor)/         Standalone form editor
  actions/          Server Actions (forms, blocks, design/assets, submissions, members,
                    domains, workspaces, settings, feature requests, contact)
  r/[slug]/         Public form
  roadmap/          Public roadmap
components/         UI components (shadcn/ui primitives in components/ui) and feature components
lib/                Supabase clients, queries, validation, design tokens, helpers
supabase/
  migrations/       SQL migrations: enums, tables, functions/triggers, RLS, seeds, design & assets
  README.md         Database schema, roles, RLS summary and RPC reference
docs/               README assets (logo and screenshots)
proxy.ts            Next.js middleware for session refresh and route protection
```

---

## 🗄️ Database at a Glance

- **17 tables / 17 enums** covering workspaces, members, invitations, forms, blocks, submissions, answers, views, domains, templates, changelog, help guides, feature requests, votes, comments and contact messages.
- **RLS everywhere** with role-aware policies for owners, admins, editors, viewers and anonymous visitors.
- **RPCs** for anonymous submissions (`submit_form`, `save_partial_submission`) and invitation acceptance (`accept_workspace_invitation`).
- **Storage bucket** `form-assets` for public logos and covers, with writes limited to editors of the owning form.

Full documentation: [`supabase/README.md`](supabase/README.md).

---

## 🤝 Contributing

This project was built as a portfolio-style clone of Tally.so. Issues and pull requests are welcome — feel free to fork it and adapt it to your own needs.

## 📄 License

No license has been specified for this repository. Please contact the repository owner before reusing the code.

---

<p align="center">
  <a href="https://github.com/AdritoAshraf/tallyclone">GitHub</a> ·
  <a href="https://nextjs.org">Next.js</a> ·
  <a href="https://supabase.com">Supabase</a> ·
  <a href="https://ui.shadcn.com">shadcn/ui</a>
</p>
