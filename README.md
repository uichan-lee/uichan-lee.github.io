# Uichan Lee — Portfolio

Personal portfolio and notes site: <https://uichan-lee.github.io/>

Static HTML/CSS/JS with no bundler, no framework, and no runtime dependencies.
Published from the `main` branch of `uichan-lee/uichan-lee.github.io` by GitHub
Pages, so a push to `main` is the deploy.

## Layout

```
index.html          landing page (English)
ko/index.html       landing page (Korean UI microcopy)
404.html            served by GitHub Pages on an unknown path
p/<slug>/           one generated page per post
posts/              editable publication Markdown + shared attachments
js/writings.js      the post list — generated
js/search-index.json  full-text index, fetched on demand — generated
sitemap.xml, feed.xml  generated
sync.js             import new notes, preserve edited posts, rebuild post list
build.js            js/writings.js + posts/ → p/, search index, feeds
```

## Commands

```bash
npm run sync      # import new vault notes, preserve edited articles, rebuild
npm run build     # rebuild generated output from committed files only
node --test sync.test.js  # verify import/preservation and exam exclusions
npm run deploy    # sync, then commit and push
```

`npm run sync` imports selected new notes from Ricky's local Obsidian Main Vault.
Existing Markdown files in `posts/` are publication copies and remain untouched;
edit those files directly. Source changes need to be reviewed and applied
manually to an existing article. Sync merges attachments, preserves publication
dates and edited titles/summaries, and rebuilds the site from publication copies.

Exam and preparation notes are excluded by filename, and matching publication
copies are removed. Vault originals are never modified. Deleting a normal
publication copy alone is temporary: sync imports the selected source again.
Missing vault folders leave existing publication copies available for rebuilds.
An empty sync leaves the existing post list and generated pages alone.

Fall 2026 DATA 144 and DATA C101 use the reviewed filename/date map in
`TOPICS[].notes`; future notes require review before inclusion. DATA 144 Week 5
(neural networks) is deferred because an existing article covers the topic.
Dates use the first listed course meeting for each note (Week 2 makeup notes
use September 8). Only referenced images are copied, checking course-local
attachments before vault-wide attachments. Missing images stop sync before
rewriting the post list.

Vault originals remain unchanged. Keep publication-only edits in `posts/`.


`npm run build` reads nothing but this repository, so it works from a fresh clone.
After changing an article title, use `title-overrides.json`; edited summaries in
`js/writings.js` survive subsequent syncs.

To preview locally:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000/>. Serving over `http://` rather than opening
the files directly matters — the post pages fetch their markdown, and `file://`
blocks that. Note this server sends no cache headers, so hard-reload
(`cmd+shift+r`) after editing a JS or CSS file.

## Contributing to this repo

See `CLAUDE.md` for the build contract, which fields survive a sync, and the
conventions the two hand-maintained HTML pages have to keep in step.
