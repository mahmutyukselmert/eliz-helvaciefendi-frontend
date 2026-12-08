import { readFile, writeFile } from 'node:fs/promises';

// Production CSS optimization belongs here. HTML is never minified.
const file = 'dist/assets/css/main.css';
const css = await readFile(file, 'utf8');
await writeFile(file, css);
