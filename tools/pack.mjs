// Minimal dependency-free ZIP writer. It deliberately stores forward-slash paths,
// which Snapchat's standards-compliant Web Lens unpacker requires.
import { readFile, writeFile, stat } from 'node:fs/promises';
import { deflateRawSync } from 'node:zlib';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertWebLensSafe } from './web-lens-security.mjs';

// Always read THIS project's source, even when invoked from another directory.
// --output changes only the destination, never the source tree or file content.
const root = fileURLToPath(new URL('../', import.meta.url));
const sourcePath = name => resolve(root, name);
const args = process.argv.slice(2);
if (args.length && (args.length !== 2 || args[0] !== '--output'))
  throw new Error('Usage: node tools/pack.mjs [--output <zip-path>]');
// Explicit production allowlist: no alternate/optimized production-only assets.

const files = [
  'index.html',
  'onboarding.js',
  'live-guide.js',
  'personal-records.js',
  'LICENSE',
  'phaser.web-lens.min.js',
  'snap-api.js',
  'vehicle-audio.js',
  'assets/roadster-body.png',
  'assets/summit-gt-body.png',
  'assets/trail-scout-body.png',
  'assets/pink-racer-body.png',
  'assets/golden-hotrod-body.png',
  'assets/summit-gt-wheel.png'
];
// Include the local profile manifest and both supplied codecs (WAV is the
// mobile-browser fallback). Only explicitly installed profiles are packaged.
for (const audioRoot of ['assets/audio/trail-scout/reference-v2', 'assets/audio/electric-roadster/electric-v1', 'assets/audio/golden-hot-rod/hotrod-v1', 'assets/audio/gtr-racer/gtr-v1']) {
  const audioManifestPath = `${audioRoot}/manifest.json`;
  const audioManifest = JSON.parse(await readFile(sourcePath(audioManifestPath), 'utf8'));
  // Runtime manifests are canonical source files. Authoring/demo manifests live
  // under vehicle-audio-preview; never rewrite a manifest during packaging.
  if (audioRoot.includes('gtr-racer')) {
    const allowed = ['gtr_idle_loop', 'gtr_low_loop', 'gtr_low_mid_loop', 'gtr_acceleration', 'gtr_deceleration'];
    if (audioManifest.assets.length !== allowed.length || new Set(audioManifest.assets.map(a => a.id)).size !== allowed.length ||
      audioManifest.assets.some(a => !allowed.includes(a.id) || ['ogg', 'wav'].some(c => a[c] !== `audio/${a.id}.${c}`)))
      throw new Error('Unexpected GTR runtime audio');
  }
  if (audioRoot.includes('electric-roadster')) {
    const allowed = ['idle_ready_loop', 'low_mid_motor_loop', 'electric_acceleration', 'regenerative_braking', 'blue_thruster_loop'];
    if (audioManifest.assets.length !== allowed.length || new Set(audioManifest.assets.map(a => a.id)).size !== allowed.length ||
      audioManifest.assets.some(a => !allowed.includes(a.id) || ['ogg', 'wav'].some(c => a[c] !== `audio/${a.id}.${c}`)))
      throw new Error('Unexpected Roadster runtime audio');
  }
  files.push(audioManifestPath);
  for (const name of new Set(audioManifest.assets.flatMap(asset => [asset.ogg, asset.wav]).filter(Boolean))) {
    if (!/^audio\/[a-z0-9_-]+\.(ogg|wav)$/.test(name)) throw new Error(`Invalid local audio path: ${name}`);
    files.push(`${audioRoot}/${name}`);
  }
}
const outputName = args.length ? resolve(args[1]) : sourcePath('halloween-sprint-web-lens.zip');
if (!outputName.toLowerCase().endsWith('.zip')) throw new Error('Output must be a .zip file');
if (new Set(files).size !== files.length) throw new Error('Duplicate production path');
if (files.includes('phaser.min.js')) throw new Error('Unsafe upstream Phaser must not be deployed');
if (files.some(path => /(^|\/)(?:\.git|tools|vehicle-audio-preview)(\/|$)|\.zip$|(?:^|\/)preview\.html$/.test(path)))
  throw new Error('Development output in production allowlist');

// Reject stale/missing script and artwork references before replacing the ZIP.
const html = await readFile(sourcePath('index.html'), 'utf8');
for (const match of html.matchAll(/(?:src\s*=\s*["']|["'])(\.\/[^"'`\s]+\.(?:js|png))(?:\?[^"']*)?["']/g)) {
  if (!files.includes(match[1].slice(2))) throw new Error(`Unpackaged runtime reference: ${match[1]}`);
}

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function u16(value) {
  const b = Buffer.alloc(2); b.writeUInt16LE(value); return b;
}

function u32(value) {
  const b = Buffer.alloc(4); b.writeUInt32LE(value >>> 0); return b;
}

const localParts = [];
const centralParts = [];
let offset = 0;

for (const path of files) {
  await stat(sourcePath(path));
  const name = Buffer.from(path.replaceAll('\\', '/'));
  const source = await readFile(sourcePath(path));
  assertWebLensSafe(path, source);
  const compressed = deflateRawSync(source, { level: 9 });
  const crc = crc32(source);
  const local = Buffer.concat([
    u32(0x04034b50), u16(20), u16(0x0800), u16(8), u16(0), u16(0),
    u32(crc), u32(compressed.length), u32(source.length), u16(name.length), u16(0), name
  ]);
  localParts.push(local, compressed);
  centralParts.push(Buffer.concat([
    u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(8), u16(0), u16(0),
    u32(crc), u32(compressed.length), u32(source.length), u16(name.length), u16(0),
    u16(0), u16(0), u16(0), u32(0), u32(offset), name
  ]));
  offset += local.length + compressed.length;
}

const central = Buffer.concat(centralParts);
const end = Buffer.concat([
  u32(0x06054b50), u16(0), u16(0), u16(files.length), u16(files.length),
  u32(central.length), u32(offset), u16(0)
]);
const archive = Buffer.concat([...localParts, central, end]);
if (archive.length >= 8 * 1024 * 1024) throw new Error(`ZIP exceeds 8 MiB: ${archive.length} bytes`);
await writeFile(outputName, archive);
console.log(`Source project: ${root}`);
console.log(`Web Lens capture-API security scan passed for all ${files.length} production files.`);
console.log(`Created ${outputName}: ${files.length} verbatim source files, ${archive.length} bytes`);
if (archive.length > 7.5 * 1024 * 1024) console.warn('ZIP is above the preferred 7.5 MiB safety target.');
