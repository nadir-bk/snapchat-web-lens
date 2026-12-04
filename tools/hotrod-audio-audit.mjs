import { readFile, readdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { inflateRawSync } from 'node:zlib';
import assert from 'node:assert/strict';
const root = 'assets/audio/golden-hot-rod/hotrod-v1';
const source = 'vehicle-audio-preview/golden-hot-rod-reference';
const ids = ['idle_loop', 'low_mid_loop', 'acceleration', 'brake', 'driving_demo'];
const hash = b => createHash('sha256').update(b).digest('hex');
const manifest = JSON.parse(await readFile(`${root}/manifest.json`));
const original = JSON.parse(await readFile(`${source}/manifest.json`));
assert.deepEqual(manifest.assets.map(a => a.id), ids);
const expected = ids.flatMap(id => ['ogg', 'wav'].map(c => `${id}.${c}`)).sort();
assert.deepEqual((await readdir(`${root}/audio`)).sort(), expected);
const zip = await readFile('halloween-sprint-web-lens.zip'), entries = new Map();
let offset = 0;
while (zip.readUInt32LE(offset) === 0x04034b50) {
  const size = zip.readUInt32LE(offset + 18), length = zip.readUInt16LE(offset + 26);
  const start = offset + 30 + length + zip.readUInt16LE(offset + 28);
  const name = zip.subarray(offset + 30, offset + 30 + length).toString();
  entries.set(name, inflateRawSync(zip.subarray(start, start + size)));
  offset = start + size;
}
assert.deepEqual([...entries.keys()].filter(n => n.startsWith('assets/audio/golden-hot-rod/')).sort(),
  [`${root}/manifest.json`, ...expected.map(n => `${root}/audio/${n}`)].sort());
assert.ok(![...entries.keys()].some(n => n.includes('high_speed_motor') || n.includes('golden-hot-rod-reference')));
assert.equal(hash(entries.get(`${root}/manifest.json`)), hash(await readFile(`${source}/manifest.json`)));
const hashes = [];
for (const a of manifest.assets) {
  assert.equal(a.loop, original.assets.find(o => o.id === a.id).loop);
  for (const c of ['ogg', 'wav']) {
    const sha256 = hash(await readFile(`${source}/${a[c]}`));
    assert.equal(hash(await readFile(`${root}/${a[c]}`)), sha256);
    assert.equal(hash(entries.get(`${root}/${a[c]}`)), sha256);
    hashes.push({file:a[c],sha256});
  }
}
for (const name of ['index.html', 'vehicle-audio.js', `${root}/manifest.json`])
  assert.equal(hash(entries.get(name)), hash(await readFile(name)));
// Preserve the installed Roadster set even if its separate audition source evolves.
const roadsterBaseline = JSON.parse(await readFile('tools/roadster-audio-audit.json'));
for (const item of roadsterBaseline.hashes) {
  const path = `assets/audio/electric-roadster/electric-v1/${item.file}`;
  assert.equal(hash(await readFile(path)), item.sha256);
  assert.equal(hash(entries.get(path)), item.sha256);
}
await writeFile('tools/hotrod-audio-audit.json', JSON.stringify({passed:true,zipBytes:zip.length,hashes}, null, 2)+'\n');
console.log(`PASS: ten source/runtime/ZIP audio hashes match; only five Hot Rod sounds packaged (${zip.length} bytes).`);
