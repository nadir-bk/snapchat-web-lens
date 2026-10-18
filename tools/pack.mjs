// Minimal dependency-free ZIP writer. It deliberately stores forward-slash paths,
// which Snapchat's standards-compliant Web Lens unpacker requires.
import { readFile, writeFile, stat } from 'node:fs/promises';
import { deflateRawSync } from 'node:zlib';

const files = [
  'index.html',
  'preview.html',
  'phaser.min.js',
  'snap-api.js',
  'assets/roadster-body.png',
  'assets/summit-gt-body.png',
  'assets/trail-scout-body.png',
  'assets/pink-racer-body.png',
  'assets/golden-hotrod-body.png',
  'assets/summit-gt-wheel.png'
];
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
