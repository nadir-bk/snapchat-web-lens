// Development only. Rebuild embedded soundboard bytes from the existing exports;
// never re-synthesize, resample, or modify an audio file. Run from the repo root.
import fs from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve('vehicle-audio-preview');
const folders=[root,...(await fs.readdir(root,{withFileTypes:true})).filter(e=>e.isDirectory()&&!e.name.startsWith('.')).map(e=>path.join(root,e.name))];
for(const folder of folders) {
  let manifest;
  try {manifest=JSON.parse(await fs.readFile(path.join(folder,'manifest.json'),'utf8'));}
  catch(error) {if(error.code==='ENOENT')continue;throw error;}
  const embedded={};
  for(const a of manifest.assets)for(const codec of ['wav','ogg']) {
    const file=path.resolve(folder,a[codec]);
    if(!file.startsWith(folder+path.sep))throw Error('Unsafe preview asset path');
    embedded[a.id+':'+codec]=(await fs.readFile(file)).toString('base64');
  }
  // Preserve the original formatter too, so historical source-hash fixtures
  // remain reproducible, not just the decoded audio bytes.
  const originalRoot=folder===root;
  const json=originalRoot?JSON.stringify(embedded):JSON.stringify(embedded).replaceAll('\":\"','\": \"').replaceAll('\",\"','\", \"');
  const content=(originalRoot?'window.AUDIO_DATA = ':'window.AUDIO_DATA=')+json+(originalRoot?';\n':';');
  if(process.argv.includes('--check')){
    if(content!==await fs.readFile(path.join(folder,'audio-data.js'),'utf8'))throw Error('Embedded regeneration differs: '+folder);
    console.log('Byte-identical regeneration verified: '+path.relative(root,folder)+'/audio-data.js');
  }else{
    await fs.writeFile(path.join(folder,'audio-data.js'),content);
    console.log('Rebuilt '+path.relative(root,folder)+'/audio-data.js');
  }
}
