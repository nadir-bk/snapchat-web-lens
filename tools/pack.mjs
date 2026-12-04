// Minimal dependency-free ZIP writer. It deliberately stores forward-slash paths,
// which Snapchat's standards-compliant Web Lens unpacker requires.
import { readFile, writeFile, stat } from 'node:fs/promises';
import { deflateRawSync } from 'node:zlib';

const files = [
  'index.html',
  'onboarding.js',
  'live-guide.js',
  'preview.html',
  'phaser.min.js',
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
  const audioManifest = JSON.parse(await readFile(audioManifestPath, 'utf8'));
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
const outputName = 'summit-sprint-web-lens.zip';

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
  await stat(path);
  const name = Buffer.from(path.replaceAll('\\', '/'));
  const source = await readFile(path);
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
await writeFile(outputName, Buffer.concat([...localParts, central, end]));
console.log(`Created ${outputName}`);
