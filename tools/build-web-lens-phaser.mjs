// Development-only, version-pinned module-pruning build. No engine code executes.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import Module from 'node:module';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const input=path.resolve(process.argv[2]||path.join(root,'phaser.min.js'));
const output=path.resolve(process.argv[3]||path.join(root,'phaser.web-lens.min.js'));
if(input===output)throw Error('Do not overwrite the original build input');
const bytes=await fs.readFile(input),sha=b=>createHash('sha256').update(b).digest('hex');
if(sha(bytes)!=='e92ddef111ba42e92d316979c732311757093688ea1810591cb7aa2858eba7a7')throw Error('Expected audited Phaser 3.90.0 input; re-audit before upgrading');
// Use the parser shipped with this Node runtime, not a network dependency.
const native=process.binding('natives')['internal/deps/acorn/acorn/dist/acorn'];
if(!native)throw Error('Build requires a Node runtime with its bundled Acorn parser');
const parser=new Module('phaser-build-acorn');parser._compile(native,'phaser-build-acorn.js');const acorn=parser.exports;
const source=bytes.toString('utf8'),parse=s=>acorn.parse(s,{ecmaVersion:'latest'});
function walk(node,fn,parent=null){if(!node||typeof node!=='object')return;fn(node,parent);for(const[key,value]of Object.entries(node)){if(key==='start'||key==='end')continue;if(Array.isArray(value))for(const n of value)walk(n,fn,node);else if(value&&typeof value==='object')walk(value,fn,node)}}
let table;walk(parse(source),n=>{if(n.type==='ObjectExpression'&&n.properties.length>1500)table=n});if(!table)throw Error('Unknown module table');
const original=new Map(table.properties.map(p=>[p.key.value,source.slice(p.value.start,p.value.end)])),changed=new Map(original),changes=[];
const key=p=>p.key?.name??p.key?.value;
function rewrite(id,edit){const old=changed.get(id),replacements=[];const ast=parse('('+old+')');edit(ast,replacements);replacements.sort((a,b)=>b[0]-a[0]);let code=old;for(const[a,b,v]of replacements)code=code.slice(0,a-1)+v+code.slice(b-1);parse('('+code+')');if(code!==old){changed.set(id,code);changes.push(id)}}
function removeItems(node,items,edits){const selected=new Set(items);for(let i=0;i<node.length;){if(!selected.has(node[i])){i++;continue}let end=i;while(end+1<node.length&&selected.has(node[end+1]))end++;const a=i===0?node[i].start:node[i-1].end,b=end===node.length-1?node[end].end:node[end+1].start;edits.push([a,b,i===0||end===node.length-1?'':',']);i=end+1}}
const removedProperties=[];
for(const[id,code]of original){rewrite(id,(ast,edits)=>walk(ast,n=>{
 if(id===85454&&n.type==='ExpressionStatement'&&n.expression.type==='CallExpression'&&n.expression.arguments[0]?.value===63595)edits.push([n.start,n.end,'']);
 if(id===11876){
  if(n.type==='SequenceExpression')removeItems(n.expressions,n.expressions.filter(e=>e.type==='AssignmentExpression'&&e.left.property?.name==='isVideo'),edits);
  if(n.type==='LogicalExpression'&&['videoWidth','videoHeight'].includes(n.right.property?.name))edits.push([n.start,n.end,('('+code+')').slice(n.left.start,n.left.end)]);
  if(n.type==='ConditionalExpression'&&n.test.property?.name==='isVideo')edits.push([n.start,n.end,('('+code+')').slice(n.alternate.start,n.alternate.end)]);
  if(n.type==='ConditionalExpression'&&('('+code+')').slice(n.alternate.start,n.alternate.end).includes('updateVideoTexture'))edits.push([n.alternate.start,n.alternate.end,'void 0']);
 }
 if(n.type==='ObjectExpression'){
  const drop=n.properties.filter(p=>{
   const k=key(p);return(id===89357&&k==='getUserMedia')||(id===82264&&k==='video')||(id===77856&&k==='Video')||(id===64589&&k==='VideoFile')||(id===51708&&String(k).startsWith('VIDEO_'))||['addVideo','createVideoTexture','updateVideoTexture'].includes(k)||(k==='video'&&p.value.type==='Literal'&&p.value.value==='video');
  });for(const p of drop)removedProperties.push({module:id,key:key(p)});removeItems(n.properties,drop,edits);
 }
 if(id===89357&&n.type==='SequenceExpression'){
  const drop=n.expressions.filter(e=>/getUserMedia/i.test(('('+code+')').slice(e.start,e.end)));
  // The legacy URL aliases were part of this obsolete capture-detection block.
  const aliases=n.expressions.filter(e=>/window\.URL=window\.URL\|\|window\.webkitURL/.test(('('+code+')').slice(e.start,e.end)));
  removeItems(n.expressions,[...drop,...aliases],edits);
 }
}));}
function dependencies(code){
 const fn=parse('('+code+')').body[0].expression,name=fn.params[2]?.name,deps=new Set();
 if(!name)return deps;
 function visit(n){if(!n||typeof n!=='object')return;
  if(/Function/.test(n.type)){
   if(n.params.some(p=>p.name===name)||n.id?.name===name)return;
   let shadow=false;function bindings(v){if(!v||typeof v!=='object'||/Function/.test(v.type))return;if(v.type==='VariableDeclarator'&&v.id.name===name)shadow=true;for(const x of Object.values(v))if(Array.isArray(x))x.forEach(bindings);else if(x&&typeof x==='object')bindings(x)}bindings(n.body);if(shadow)return;
  }
  if(n.type==='CallExpression'&&n.callee.type==='Identifier'&&n.callee.name===name){if(n.arguments[0]?.type!=='Literal'||typeof n.arguments[0].value!=='number')throw Error('Dynamic module dependency: '+code.slice(Math.max(0,n.start-40),n.end+10));deps.add(n.arguments[0].value)}
  for(const v of Object.values(n))if(Array.isArray(v))v.forEach(visit);else if(v&&typeof v==='object')visit(v);
 }visit(fn.body);return deps;
}
function reachable(modules){const found=new Set();function visit(id){if(found.has(id))return;if(!modules.has(id))throw Error('Missing module '+id);found.add(id);for(const dep of dependencies(modules.get(id)))visit(dep)}visit(85454);return found}
const oldReach=reachable(original),newReach=reachable(changed),removed=[...oldReach].filter(id=>!newReach.has(id));
for(const id of [18471,89025,11511,10247,29849,58352,43267,33720,63595])if(newReach.has(id))throw Error('Video module retained '+id);
const license=`/*! Phaser v3.90.0 — Web Lens local build (video modules excluded).
 * The MIT License (MIT)
 * Copyright (c) 2024 Richard Davey, Phaser Studio Inc.
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of
 * this software and associated documentation files (the "Software"), to deal in
 * the Software without restriction, including without limitation the rights to
 * use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
 * the Software, and to permit persons to whom the Software is furnished to do so,
 * subject to the following conditions:
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
 * FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
 * COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
 * IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
 * CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */\n`;
const result=license+source.slice(0,table.start)+'{'+table.properties.filter(p=>!removed.includes(p.key.value)).map(p=>p.key.value+':'+changed.get(p.key.value)).join(',')+'}'+source.slice(table.end);
parse(result);for(const token of ['getUserMedia','getDisplayMedia','ImageCapture','mediaDevices','HTMLVideoElement','requestVideoFrameCallback','srcObject','createVideoTexture','updateVideoTexture'])if(result.toLowerCase().includes(token.toLowerCase()))throw Error('Forbidden token '+token);
await fs.writeFile(output,result);
const report={inputSha256:sha(bytes),outputSha256:sha(result),beforeBytes:bytes.length,afterBytes:Buffer.byteLength(result),modulesBefore:original.size,modulesAfter:original.size-removed.length,changedModules:changes,removedModules:removed,removedProperties};
await fs.writeFile(output+'.build.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
