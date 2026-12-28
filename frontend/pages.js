import { copyFileSync, mkdirSync } from 'node:fs'

const destination = new URL('../docs/', import.meta.url)
mkdirSync(destination, { recursive: true })
copyFileSync(new URL('./dist/index.html', import.meta.url), new URL('index.html', destination))
