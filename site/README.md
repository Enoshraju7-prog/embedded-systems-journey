# Embedded Journey: the website

This folder turns the notes in this repo into a searchable website. The notes stay the source of truth: nothing here needs editing when a new day or concept is added.

**How it updates:** every push to `main` rebuilds and redeploys the site (Vercel reads `vercel.json` at the repo root).

## What it reads

| Notes | Becomes |
|---|---|
| `concepts/NN-topic/README.md` | a concept page, in number order |
| `days/YYYY-MM-DD_topic/README.md` | a day-log page, newest first in the sidebar |
| `projects/P1-name/README.md` | a project page (the folder can hold code too) |
| `TOPICS.md` | the topic index page |
| `README.md` tables: *Browse by concept*, *Browse by date*, *… progress*, *Projects*, *Boards*, *Diagram style* | the home page cards, day list, progress register, projects, bench and colour key |

## Writing rules the site relies on

- The first `# Heading` is the page title. A `> quote` right under it becomes the subtitle.
- `## Headings` get the same anchors as on GitHub, so `README.md#some-section` links keep working.
- Lines starting with `→` become arrow lists; groups of `**Label:** …` lines become a small spec box.
- Diagrams go in the concept's `diagrams/` folder as SVG and are linked with `![alt](diagrams/name.svg)`.
- ```` ```mermaid ```` blocks are drawn as diagrams; ```` ```c ```` blocks get syntax colours.

## Run it locally

```bash
cd site
npm ci
npm run build          # writes site/_out
npx http-server _out   # optional preview
```
