# Nilima Rahman — Portfolio

Semantic HTML, CSS, and a small amount of vanilla JavaScript. No framework, no build step. The code was vibe-coded with Claude (AI) with my professor's permission; all written content and images are my own.

## Files

| File | What it is |
| --- | --- |
| `index.html` | Home |
| `about.html` | Bio |
| `work.html` | Projects, coursework, skills |
| `position-paper.html` | Position paper + chart |
| `accessibility.html` | Accessibility statement + known issues log |
| `404.html` | Not-found page (Netlify serves it automatically) |
| `css/styles.css` | All styles. Colors are at the top, with light and dark values |
| `js/main.js` | Theme toggle, mobile menu, project filter, scroll reveal, chart |
| `images/` | Put your photos and screenshots here |
| `netlify.toml` | Netlify settings |

## Adding your content

Search every `.html` file for **TODO**. Each placeholder looks like this:

```html
<!-- TODO: ... -->
<p class="todo"><span class="todo-label">To write</span> ...</p>
```

Replace the whole `<p class="todo">…</p>` with your own `<p>…</p>`.

- **Photos:** Put the file in `images/`, then swap the `<div class="photo">` for
  `<img src="images/your-photo.jpg" alt="your own alt text" width="600" height="600">`.
- **Project screenshots:** Replace the illustration inside `<div class="mini" aria-hidden="true">` with an `<img>` with alt text. Remove `aria-hidden="true"` from that wrapper once it contains a real image.
- **Chart:** Fill in the table rows on `position-paper.html`. The chart draws itself from the table, so there's only one place to edit numbers.
- **Small handwritten notes and sticky notes** (for example, "that's me!"): These are short labels. Change them to your own wording.
- **Navigation:** The header and footer are identical on every page. If you change one, copy the change to all six files.

## Put it on Netlify

1. Create a new GitHub repo (for example, `portfolio`) and upload all these files to it.
2. On netlify.com, sign in with GitHub, then choose **Add new site → Import an existing project → GitHub**, and pick the repo.
3. Leave **Build command** empty and set **Publish directory** to `.`. Then click **Deploy**.
4. Under **Site configuration → Change site name**, pick something like `nilima-rahman`.
   Your link becomes `https://nilima-rahman.netlify.app`.
5. Every time you commit a change on GitHub, Netlify redeploys within about a minute.

You don't want to use Git yet? Use **Add new site → Deploy manually** and drag the whole folder onto the page.

## Accessibility checks to run after each change

- WAVE and axe DevTools browser extensions: aim for 0 errors
- Lighthouse → Accessibility
- Tab through the page with no mouse; the skip link should appear on the first Tab
- Turn on grayscale (OS color filters) and reduced motion
