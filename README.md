[![Aayush Singla — Software Developer at KPIT. Open the interactive portfolio.](docs/cover.svg)](https://aayush-singla-portfolio.vercel.app/)

**[Explore the portfolio](https://aayush-singla-portfolio.vercel.app/) · [View résumé](./Aayush-Singla-Resume.pdf) · [LinkedIn](https://www.linkedin.com/in/aayush-singla-ab439122a/) · [Discuss a project](https://aayush-singla-portfolio.vercel.app/#contact)**

I'm Aayush, a software developer at KPIT. I build interactive websites and the tools people use behind the scenes, from a showroom's catalogue editor to a diagnostic reader for automotive engineers.

## Selected work

| Project | What you can do |
| --- | --- |
| [Aangan](https://aangan-luxury-residences.vercel.app) | Tour four homes, compare floor plans and try a private viewing request with sample data. |
| [Vishal Gallery](https://vishal-gallery.netlify.app) | Browse a Faridabad furniture showroom by category on your phone. |
| [MESA](https://mesa-six-delta.vercel.app) | Follow a restaurant order from the guest menu to the kitchen queue. |
| [UDS Trace Analyzer](https://github.com/AayushSingla456/UDS-analyzer/tree/master) | Decode CAN logs, inspect request timing and generate reports using a Rust desktop app or CLI. |
| [SmartWaste](https://github.com/AayushSingla456/SmartWaste) | Monitor Arduino bin sensors and trigger alerts when fill levels cross a threshold. |

## Skills

- **Interfaces and motion** — TypeScript, JavaScript, React, Next.js, GSAP, WebGL
- **Services and data** — Java, Spring Boot, Node.js, Express, MySQL, MongoDB, SQLite, Supabase
- **Diagnostics** — Rust, CAN, ISO-TP, UDS, J1939
- **Testing and tools** — Playwright, Postman, Git

<details>
<summary>Run the portfolio locally</summary>

## Run

Use Node 22.13+ and npm. From this folder, run `npm ci`, then `npm run dev -- --host 127.0.0.1 --port 5180`. For a static build, run `npm run build` and serve `dist/` at the domain root.

Run `npm test` with the dev server running and Google Chrome installed. To check a different local server, pass its base URL with `npm test -- http://127.0.0.1:4173`. The tests use fictional input and attempt to cancel the email handoff. Captures and a printable PDF go in `.qa/`.

## Content

- Edit projects, links, the résumé project summaries and the contact address in `src/content.ts`.
- Edit experience and education in the Resume component in `src/main.tsx`.
- The contact form opens the visitor’s email application. There is no message database or delivery service.

## Motion

Selected work crossfades between five silent project previews. Aangan and Vishal Gallery open with their original property and showroom footage. Watch preview plays each site's interface recording with native controls. MESA shows its guest menu, SmartWaste uses simulated bin readings, and UDS Trace Analyzer animates actual CLI output from a synthetic CAN trace.

GSAP drives Lenis and the section reveals. React Spring drives interactive controls. Reduced motion follows the OS preference, including changes while the page is open.

The README cover uses animated SVG. Click it to open the portfolio. The diagnostic demo uses a fictional exchange.

</details>
