# Design contract — dbontr.github.io

## Direction
The site should read like a printed journal or a LaTeX paper. It should not look like a styled book or a design studio's site, nor like a bare web page with blue links.

- **No ornament.** No Roman-numeral openers, § marks outside articles, fleurons, figure labels on decoration, entry numbers, or letterspaced capitals.
- **Keep only the devices that do a job in a paper.** That means section numbers, abstracts, footnotes, figure captions, booktabs tables and a bibliography.
- **The content leads.** There is no separate landing page: the site opens on About.
- **Lead images.** Each entry may have one: `% compendium: image = file` (with `imagealt`, `imagecaption`) for LaTeX essays, and `visual` for research write-ups.

## Pages
1. `index.html`: About, and the site's front page. It opens with a `\maketitle`-style block (name; Electrical Engineering, University of Kansas), then the bio, Contact, Education and Publications.
2. `work.html`: entries newest first, each separated by a hairline rule. The subject filter appears once there is more than one subject.
3. `entry.html?id=…`: one entry, in a single 40rem column. It has a small "← Work" link, a lead image slightly wider than the text, the title left-aligned beneath it, one meta line, a run-in **Abstract.**, then numbered sections with figures and math in the flow.

`about.html`, `lesson.html`, `publications.html`, `contact.html`, `research.html` and `research-item.html` are redirects, so old links keep working.

## Type
- **Computer Modern for everything**, loaded from KaTeX's font files (`KaTeX_Main`) so prose and math are the same face. Code uses `KaTeX_Typewriter`.
- **Body:** 19px with line height 1.5, justified and hyphenated. Paragraphs are separated by a 1.5em first-line indent, not by space. The first paragraph after a heading is not indented.
- **Headings follow `article.cls`.**
  - Title: 1.728em, regular weight.
  - `\section`: bold, 1.3em, numbered `1  Heading`.
  - `\subsection`: bold, 1.12em.
- **amsthm:** a bold label; theorem-like bodies in italic, definitions upright. A proof starts with *Proof.* and ends with □.
- **Captions** read "Figure n: …". Tables use booktabs rules.
- Small caps appear only on the running-head name.

## Color
Grey-green paper and ink, with no link color.

| Role | Value |
| --- | --- |
| Paper | `#d9dbd3` |
| Ink | `#1b1a18` |
| Secondary (dates, meta, summaries) | `#57524b` |
| Hairlines | ink at 16% |
| Figures only | `#2b4f78` (the Bloch vector) |

Links are ink-colored, as references are in print. In running text they carry a faint 0.5px underline that darkens on hover. List titles and navigation have no underline until hover.

## Layout
- Index pages use a 40rem column.
- Articles are one column. Two columns were tried and looked good, but they need more material than the entries have.
- Footnotes collect at the end of the article.

## Motion
None.

## Content rules
- Research visuals must be genuine public outputs of the work. Never confidential or fabricated imagery.
- No invented metrics, awards, publications, dates or claims.

## Writing an entry
See `data/README.md`.
