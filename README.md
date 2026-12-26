# Personal Portfolio Website

My portfolio: websites, AI tools and the marketing that brings people to them. A 3D laptop follows the scroll and opens each project on its screen.

**Live site:** https://nwankwo-dave-portfolio.vercel.app

## Update the content

Almost everything on the home page comes from `src/data/site.ts`:

- **Add a project:** copy a block in `projects` and put 1280x800 `.webp` screenshots in `public/work`. The 3D scroll, colours and filters pick it up.
- **Filters:** AI, Websites, Video and UGC. Empty ones stay hidden, and the filter row appears once two of them have projects.
- **Reviews and writing links:** both sections stay hidden until their list has a real entry.

## 3D and light versions

The text loads first and the 3D code after it. Phones with little memory, slow or data-saving connections, and people who turned motion off get a light version with still pictures. Add `?view=3d` or `?view=light` to the address to test either one.

## Built with

React 18, Vite, TypeScript, Tailwind CSS, React Three Fiber, GSAP ScrollTrigger, Resend and Vercel.

## Run it locally

```bash
npm install
npm run dev
```

## Contact forms

Both forms post to `api/contact.ts`, which emails the lead through Resend. In Vercel, set `RESEND_API_KEY` under Settings > Environment Variables. Never put the key in the code.

Optional: `CONTACT_TO_EMAIL` changes who gets the leads. `CONTACT_FROM_EMAIL` changes the sender once a domain is verified in Resend.

## Deployment

The project is deployed on Vercel.
Any changes pushed to the main branch are automatically deployed.

## Author

Nwankwo Ebuka Dave

GitHub: https://github.com/NwankwoDave01

Email: ebukadave2009@gmail.com
