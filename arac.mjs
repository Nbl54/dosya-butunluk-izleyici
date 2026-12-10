import { readdir, readFile, writeFile, realpath } from 'node:fs/promises';
import { resolve, relative, join, sep } from 'node:path';
import { createHash } from 'node:crypto';

const [mode, directory, manifest] = process.argv.slice(2);
if (!['kaydet', 'kontrol'].includes(mode) || !directory || !manifest) {
  throw new Error('Kullanım: node arac.mjs <kaydet|kontrol> <klasör> <referans.json>');
}
const root = await realpath(directory);
const referencePath = resolve(manifest);
const files = new Map();

async function visit(folder) {
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const path = join(folder, entry.name);
    if (path === referencePath || entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) await visit(path);
    if (entry.isFile()) {
      const digest = createHash('sha256').update(await readFile(path)).digest('hex');
      files.set(relative(root, path).split(sep).join('/'), digest);
    }
  }
}

await visit(root);
if (mode === 'kaydet') {
  await writeFile(referencePath, JSON.stringify(Object.fromEntries(files), null, 2), { flag: 'wx' });
  console.log(files.size, 'dosya kaydedildi.');
} else {
  const previous = new Map(Object.entries(JSON.parse(await readFile(referencePath, 'utf8'))));
  const result = {
    eklenen: [...files.keys()].filter(path => !previous.has(path)),
    silinen: [...previous.keys()].filter(path => !files.has(path)),
    degisen: [...files.keys()].filter(path => previous.has(path) && files.get(path) !== previous.get(path))
  };
  console.log(JSON.stringify(result, null, 2));
  if (Object.values(result).some(paths => paths.length)) process.exitCode = 1;
}
