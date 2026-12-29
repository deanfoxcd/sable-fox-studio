# 🦊 Sable Fox Studio

A website for the art studio of Isabelle Fox in the foothills of the Smoky Mountains, Tennessee. Visitors can see the artwork, read the journal, join the newsletter and ask about commissions. The artist runs the portfolio and journal from a private admin area, with no code changes needed.

**Live site:** [sablefoxstudio.com](https://www.sablefoxstudio.com) · **Shop:** coming soon

![Home page of Sable Fox Studio](docs/screenshots/home.jpg)

| Portfolio | About |
| --- | --- |
| ![Portfolio gallery](docs/screenshots/portfolio.jpg) | ![About the artist](docs/screenshots/about.jpg) |

---

## ✨ Features

**For visitors**

- Portfolio gallery in a masonry layout, with a full-size image view
- Journal where each entry has a picture and its own shareable address
- Newsletter signup and an inquiry form that emails the studio, both with reCAPTCHA
- Page titles, descriptions and a sitemap for search engines

**For the artist**

- Admin landing page linking to each area
- Portfolio manager to upload, describe, reorder and delete artwork
- Journal editor with fonts, sizes, headings, lists, quotes, links, drafts and publishing
- Password reset by email

---

## 🔧 Under the Hood

- **Layered admin security:** access is checked in middleware and in server actions, and database row security protects the portfolio and journal.
- **Large photos just work:** they are resized in the browser and uploaded straight to storage, which keeps them under Vercel's request size limit.
- **Fast public pages:** the portfolio and journal are cached, and refresh as soon as the artist saves a change.
- **No lost writing:** unsaved journal entries are kept in the browser and brought back after leaving the page.
- **Tested:** 170 automated tests with Vitest and Testing Library.

---

## 🧰 Tech Stack

| Area | Used |
| --- | --- |
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4, Flowbite React |
| Database, auth and file storage | Supabase |
| Journal editor | Tiptap |
| Email | Nodemailer with Gmail |
| Hosting | Vercel |

---

## 📬 Contact

Built by [Dean Fox](https://github.com/deanfoxcd).
