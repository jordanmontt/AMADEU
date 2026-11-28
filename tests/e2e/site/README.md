# E2E build root

The E2E site (`npm run build:e2e`) is built with this folder as Astro's root, so the files
Astro generates in `.astro/` stay here and never replace the ones a running `astro dev` uses.
The source, public files and output are the project's own; see `astro.config.mjs`.
