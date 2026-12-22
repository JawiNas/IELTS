// Runs only for the website build: copies the installers next to the site, so that the
// download links work for everyone whether the repository is private or public.
import { cpSync, existsSync } from 'node:fs'
if (existsSync('downloads')) cpSync('downloads', 'dist/downloads', { recursive: true })
