[![Aayush Singla — Software Developer at KPIT. Open the interactive portfolio.](docs/cover.svg)](https://aayush-portfolio-website.netlify.app/)

**[Explore the portfolio](https://aayush-portfolio-website.netlify.app/) · [View résumé](./Aayush-Singla-Resume.pdf) · [LinkedIn](https://www.linkedin.com/in/aayush-singla-ab439122a/) · [Discuss a project](https://aayush-portfolio-website.netlify.app/#contact)**

I'm Aayush, a software developer at KPIT. I build interactive websites and the tools people use behind the scenes, from a showroom's catalogue editor to a diagnostic reader for automotive engineers.

**[Services guide](./public/assets/aayush-singla-services.pdf)** · Visit [Work](https://aayush-portfolio-website.netlify.app/#work) for five case studies covering Vishal Gallery, Aangan, MESA, LastUnit and UDS Trace Analyzer.

## Selected work

| Project | What you can do |
| --- | --- |
| [Aangan](https://aangan-luxury-residences.vercel.app) | Tour four homes, compare floor plans and try a private viewing request with sample data. |
| [Vishal Gallery](https://vishal-gallery.netlify.app) | Browse a Faridabad furniture showroom by category on your phone. |
| [MESA](https://mesa-six-delta.vercel.app) | Follow a restaurant order from the guest menu to the kitchen queue. |
| [UDS Trace Analyzer](https://github.com/AayushSingla456/UDS-analyzer/tree/master) | Decode CAN logs, inspect request timing and generate reports using a Rust desktop app or CLI. |
| [SmartWaste](https://github.com/AayushSingla456/SmartWaste) | Monitor Arduino bin sensors and trigger alerts when fill levels cross a threshold. |
| [LastUnit](https://lastunit.aayushsingla456.workers.dev/) | Race 500 simulated shoppers for one pair of shoes, interrupt checkout and watch the waitlist recover. [Source and architecture](https://github.com/AayushSingla456/LastUnit) |

## Skills

- **Interfaces and motion** — TypeScript, JavaScript, React, Next.js, GSAP, WebGL
- **Services and data** — Java, Spring Boot, Node.js, Express, MySQL, MongoDB, SQLite, Supabase
- **Inventory automation** — Cloudflare Workers, Durable Objects, event processing and retries
- **Diagnostics** — Rust, CAN, ISO-TP, UDS, J1939
- **Testing and tools** — Playwright, Postman, Git

## The Ink Portfolio

Scroll to write the page with a fountain pen and scroll back to rewind. Dip the nib in the bottle to switch colours or draw on the opening page with a mouse or stylus. With reduced motion enabled, the whole page is readable immediately.

### Local preview and publishing

Open [public/index.html](public/index.html) directly in a browser. The site runs without a package install or build step.

- Edit the profile, services, skills, process and projects in the script in that file.
- Store project screenshots in [public/assets/work](public/assets/work) and fonts in [public/assets/fonts](public/assets/fonts).
- The project enquiry form posts to Netlify Forms with a honeypot and a dedicated confirmation page. The live site sends notification emails to Aayush. For a new site, enable form detection and configure notifications in Netlify. Local file previews do not accept enquiries.
- WhatsApp and direct email work independently of the form. Generate the services PDF by printing [docs/services.html](docs/services.html) at A4 size with background graphics enabled.
- Publish only the public directory to Netlify. The production branch is main when configuring a Git connection.

### Checking a release

With Node, Chrome and Playwright installed, run `node docs/check.cjs https://aayush-portfolio-website.netlify.app/` from the repository root. It checks the project links, opens all five case studies, tests keyboard focus, validates the form and simulates failed and successful submissions at four viewport widths. The script intercepts submissions so it never sends an enquiry. Verify a real submission separately in the Netlify Forms dashboard, including its spam tab.
