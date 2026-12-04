import { readFile, writeFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { inflateRawSync } from 'node:zlib';
import assert from 'node:assert/strict';
const root = 'assets/audio/trail-scout/reference-v2';
const source = 'vehicle-audio-preview/trail-scout-reference';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const baseline = JSON.parse(await readFile('tools/trail-audio-source-baseline.json', 'utf8'));
for (const item of [...baseline.source, ...baseline.otherAudio]) {
  assert.equal(sha(await readFile(item.path)), item.sha256.toLowerCase(), `Preserved: ${item.path}`);
}
const manifest = JSON.parse(await readFile(`${source}/manifest.json`, 'utf8'));
assert.deepEqual(manifest.assets.map(a => a.id).sort(),
  ['idle_loop', 'torque_drive_loop', 'loaded_climb_loop', 'throttle_acceleration', 'throttle_release', 'driving_demo'].sort());
const expected = ['manifest.json', ...manifest.assets.flatMap(a => [a.ogg, a.wav])].sort();
async function filesAt(dir, prefix = '') {
  const result = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) result.push(...await filesAt(`${dir}/${entry.name}`, `${prefix}${entry.name}/`));
    else result.push(`${prefix}${entry.name}`);
  }
  return result.sort();
}
assert.deepEqual(await filesAt('assets/audio/trail-scout'), expected.map(name => `reference-v2/${name}`).sort());
const zip = await readFile('halloween-sprint-web-lens.zip'), entries = new Map();
let offset = 0;
while (zip.readUInt32LE(offset) === 0x04034b50) {
  const size = zip.readUInt32LE(offset + 18), length = zip.readUInt16LE(offset + 26);
  const start = offset + 30 + length + zip.readUInt16LE(offset + 28);
  const name = zip.subarray(offset + 30, offset + 30 + length).toString();
  assert.ok(!name.includes('\\') && !name.includes('reference-' + 'v1'));
  entries.set(name, inflateRawSync(zip.subarray(start, start + size)));
  offset = start + size;
}
assert.deepEqual([...entries.keys()].filter(n => n.startsWith(`${root}/`) && /\.(ogg|wav)$/.test(n)).sort(),
  expected.filter(n => /\.(ogg|wav)$/.test(n)).map(n => `${root}/${n}`).sort());
const hashes = [];
for (const name of expected) {
  const sourceHash = sha(await readFile(`${source}/${name}`));
  const installedHash = sha(await readFile(`${root}/${name}`));
  const zipHash = sha(entries.get(`${root}/${name}`));
  assert.equal(installedHash, sourceHash, name);
  assert.equal(zipHash, sourceHash, `ZIP: ${name}`);
  hashes.push({ name, sha256: sourceHash, installedMatches: true, zipMatches: true });
}
for (const name of ['index.html', 'preview.html', 'vehicle-audio.js']) {
  const content = await readFile(name, 'utf8');
  assert.ok(!content.includes('reference-' + 'v1'));
  assert.equal(sha(entries.get(name)), sha(await readFile(name)));
}
const previews = JSON.parse(await readFile('vehicle-audio-preview/manifest.json', 'utf8'));
assert.ok(previews.assets.every(a => !a.id.startsWith('trail_' + 'scout')));
const embeddedJs = await readFile('vehicle-audio-preview/audio-data.js', 'utf8');
const embedded = JSON.parse(embeddedJs.slice(embeddedJs.indexOf('=') + 1).trim().replace(/;$/, ''));
assert.equal(Object.keys(embedded).length, previews.assets.length * 2);
for (const a of previews.assets) for (const codec of ['ogg', 'wav']) {
  assert.equal(sha(Buffer.from(embedded[`${a.id}:${codec}`], 'base64')),
    sha(await readFile(`vehicle-audio-preview/${a[codec]}`)));
}
const report = { passed: true, sourceFolderUnchanged: true, otherVehicleAudioUnchanged: true,
  cleanRuntimeTree: true, cleanZip: true, installedFiles: hashes };
await writeFile('tools/trail-audio-audit.json', JSON.stringify(report, null, 2) + '\n');
console.log(`PASS: ${hashes.length} installed and ZIP SHA-256 matches; authoritative source and other audio preserved; clean runtime tree/ZIP.`);
