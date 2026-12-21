# Site content

All visible content comes from JSON in this folder and from LaTeX in `compendium/`. The HTML files are thin shells rendered by `assets/js/site.js`.

## Files

- `site.json`: navigation, page titles and descriptions, home and about copy.
- `compendium-tex.json`: generated from `compendium/*/article.tex`. Do not edit by hand.
- `profile.json`: portrait, biography, education, experience, skills.
- `publications.json`: papers and posters, shown on About as a numbered bibliography.
- `projects.json`: research write-ups, each shown as a compendium entry.
- `links.json`: email and profiles, shown on About.

## Write an entry in LaTeX

1. Copy `tools/article-template.tex` to `compendium/<slug>/article.tex`. The folder name becomes the address, `entry.html?id=<slug>`.
2. Fill in the comment lines at the top (`subject`, `date`, `summary`, optional `subtitle`, and optional `image` with `imagealt` and `imagecaption` for the lead image, a file in the same folder), the `\title`, the abstract and the body. Remove `draft = true` when it is ready.
3. Put images in the same folder and use `\includegraphics` and `\caption` as usual.
4. Push to `main`. The *Build compendium* action typesets the PDF, converts the article to HTML with pandoc, and commits `article.html`, `article.pdf` and `compendium-tex.json`. The entry appears a minute or two later.

Entries are listed newest first by `date`. Footnotes collect at the end of the article. Theorem, lemma, proposition, corollary, definition, example and remark environments are styled; define them with `\newtheorem` as in the template.

To build locally instead, install pandoc 3 and run `node tools/build-compendium.mjs`.

## Add a publication

Add a new object near the top of `publications.json`:

```json
{
  "id": "2027-short-unique-id",
  "title": "Publication title",
  "authors": "Author One, Devon Bontrager, Author Three",
  "type": "Journal article",
  "venue": "Journal or conference",
  "year": 2027,
  "date": "March 2027",
  "location": "Optional location",
  "award": "Optional award",
  "tags": ["Quantum Computing", "PDE"],
  "links": { "doi": "https://doi.org/..." }
}
```

Use `links.url` instead of `links.doi` for a normal web page, poster, or PDF. Optional fields can simply be omitted.

## Add a research item

Add the write-up to `projects.json`, then list it in `compendium.json` with `"kind": "research"`, its `id`, a `subject` and a `date`. It gets a page at `entry.html?id=<id>`.

```json
{
  "id": "short-unique-id",
  "title": "Research title",
  "subtitle": "One-line technical description",
  "year": "2026–2027",
  "category": "Quantum computing",
  "summary": "Short research-page summary.",
  "visual": "assets/images/research/project-output.png",
  "visualAlt": "Describe the real output shown in the image.",
  "visualCaption": "Optional short provenance/caption for the project output.",
  "tags": ["Quantum Computing", "Scientific Computing"],
  "overview": [
    "First overview paragraph.",
    "Second overview paragraph."
  ],
  "sections": [
    {
      "heading": "Methods",
      "paragraphs": ["Optional explanatory paragraph."],
      "items": ["Method one", "Method two"]
    }
  ],
  "relatedPublications": ["publication-id-from-publications-json"],
  "links": {
    "code": "https://github.com/...",
    "Benchmark repository": "https://github.com/..."
  }
}
```

`visual`, `visualAlt`, and `visualCaption` are optional. Research visuals must be genuine public/project-approved artifacts from the work itself, such as plots, benchmark outputs, screenshots, or figures. Never add confidential, embargoed, internal-only, or otherwise non-public material. If no approved public visual exists, omit the visual rather than creating a decorative substitute.

## Change page copy, profile or links

Edit `site.json`, `profile.json` or `links.json`. No HTML editing is needed for ordinary updates.
