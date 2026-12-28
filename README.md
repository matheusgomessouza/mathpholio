![Mathpholio: the hero section over the 3D night city](./public/readme/mathpholio-cover.jpg)

**💻 Projeto / Project**

My personal website and portfolio: https://mathpholio.vercel.app

The page is a neon city at night, drawn in 3D with Three.js. Scroll flies the camera through the streets, and each section sits on top of the city:

- **Case files:** 3 live products I built and run (Community Cares, Flui and My Money Journey), with the stack of each one.
- **Career log:** 6 years of roles, with a filter by area (frontend, mobile, backend, architecture).
- **Stack:** the tools I use, grouped by area.
- **Terminal:** a small shell. Type `help` to see the commands; some of them also change the city.
- **Contact:** a form that sends me an email through EmailJS, plus links and the CV download.

The city controls (Rain, Neon, Warp and Motion) sit in the bottom-left corner. The city stops when the tab is hidden or the canvas leaves the screen. With `prefers-reduced-motion`, it starts still. If WebGL is not available, the page works without the city.

---

**👨‍💻 Tecnologias / Technologies**

Esse projeto foi desenvolvido com as seguintes tecnologias / This project was developed with the following technologies:

- [Next.js](https://nextjs.org/) 15 (App Router) and [React](https://react.dev/) 19
- [TypeScript](https://www.typescriptlang.org/)
- [Three.js](https://threejs.org/) for the city
- CSS Modules and [Tailwind CSS](https://tailwindcss.com/)
- [TanStack Query](https://tanstack.com/query), [React Hook Form](https://react-hook-form.com/) and [Zod](https://zod.dev/) for the contact form
- [EmailJS](https://www.emailjs.com/) to send the form
- [Vitest](https://vitest.dev/) and [Testing Library](https://testing-library.com/) for tests
- [Playwright](https://playwright.dev/) and [pixelmatch](https://github.com/mapbox/pixelmatch) for the visual diff against the design prototype
- [ESLint](https://eslint.org/), [Prettier](https://prettier.io/), [knip](https://knip.dev/) and [Husky](https://typicode.github.io/husky/)
- [Vercel](https://vercel.com/) for hosting, Analytics and Speed Insights

---

**🛠️ Rodando localmente / Running locally**

Use Node.js 18.18 or later.

```bash
npm ci
npm run dev           # http://localhost:3000
npm run test-commit   # all tests, once
npm run lint
npm run build
```

The contact form reads `NEXT_PUBLIC_EMAILJS_SERVICE_ID`, `NEXT_PUBLIC_EMAILJS_TEMPLATE_ID` and `NEXT_PUBLIC_EMAILJS_PUBLIC_KEY` from `.env.local`. Without them, the form shows its error message.

`npm run visual-diff` compares the running app (`npm run dev`) with the approved prototype in `docs/redesign/prototype.html`, at 1366×900 and 390×844. The redesign plan and its status are in `docs/redesign/`.

---

📖 **Documentation**

[https://www.notion.so/mathpholio](https://www.notion.so/Portfolio-Website-c2d58629e0204d8abaa895ec3d0996d0?pvs=4)

---

**🧑🏾‍💻 Autor / Author**

**Matheus Gomes de Souza**

LinkedIn: https://www.linkedin.com/in/matheus-gomes-de-souza/ <br/>
E-mail: matheuscoworking@outlook.com
