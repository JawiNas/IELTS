// Writes src/content/downloads.json from the files in downloads/. The release workflow runs it.
import { existsSync, readdirSync, statSync, writeFileSync } from 'node:fs'
const kind = { '.exe': 'windows', '.dmg': 'mac', '.apk': 'android' }, out = {}
for (const f of existsSync('downloads') ? readdirSync('downloads') : []) {
  const k = kind[f.slice(f.lastIndexOf('.'))]
  if (k) out[k] = { file: f, size: `${Math.ceil(statSync(`downloads/${f}`).size / 1048576)} MB` }
}
writeFileSync('src/content/downloads.json', JSON.stringify(out, null, 1) + '\n')
console.log(out)
