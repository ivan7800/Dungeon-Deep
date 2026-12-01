import assert from 'node:assert/strict';
import {makeRenderer,createDynamicStream} from './renderer.mjs';
import {create} from './world.mjs';
import {RESOURCE_TYPES} from './regions.mjs';
let current,uploads=[],draws=[],allocations=[],id=0;
const gl=new Proxy({COMPILE_STATUS:1,LINK_STATUS:2,STATIC_DRAW:3,DYNAMIC_DRAW:4,createShader:()=>({}),createProgram:()=>({}),getShaderParameter:()=>true,getProgramParameter:()=>true,getAttribLocation:()=>0,getUniformLocation:()=>({}),createBuffer:()=>++id,createTexture:()=>({}),bindBuffer:(_,b)=>{current=b},bufferData:(_,data,kind)=>{if(typeof data==='number')allocations.push({buffer:current,bytes:data});else uploads.push({buffer:current,kind,size:data.length});},bufferSubData:(_,offset,data)=>uploads.push({buffer:current,kind:4,size:data.length,offset,data:data.slice()}),drawArrays:(_,offset,count)=>draws.push({buffer:current,count}),getError:()=>0},{get:(o,k)=>k in o?o[k]:typeof k==='string'&&k===k.toUpperCase()?10:()=>{}});
globalThis.document={createElement:()=>({getContext:()=>({fillRect(){}})})};
const r=makeRenderer({width:800,height:450,getContext:()=>gl});const s=create();r.render(s);assert.equal(uploads.filter(x=>x.kind===gl.STATIC_DRAW).length,2);assert.equal(uploads.filter(x=>x.kind===gl.DYNAMIC_DRAW).length,1);const initial=uploads.length;
s.time=1;r.render(s);assert.equal(uploads.length,initial+1);assert.equal(uploads.at(-1).kind,gl.DYNAMIC_DRAW);console.log('OK recursos y mapa no se reenvían cada fotograma');
const item=s.objects.find(o=>RESOURCE_TYPES.includes(o.type));item.alive=false;r.render(s);assert.equal(uploads.length,initial+3);assert.equal(uploads.at(-2).kind,gl.STATIC_DRAW);console.log('OK recoger recurso invalida únicamente su geometría estática');
r.render(create(1));assert.equal(uploads.slice(-3).filter(x=>x.kind===gl.STATIC_DRAW).length,2);console.log('OK cambio de región reconstruye mapa y recursos');
assert.equal(r.error(),0);assert(draws.every(x=>Number.isInteger(x.count)&&x.count>=0));console.log('3 pruebas de caché de geometría superadas (WebGL simulado)');

const fixture=createDynamicStream(gl,99),start=allocations.length;
const a=new Float32Array(27).fill(1),b=new Float32Array(54).fill(2);
assert.equal(fixture.upload(a,b),9);assert.equal(allocations.length,start+1);assert.deepEqual(uploads.at(-1).data,new Float32Array([...a,...b]));const cap=fixture.capacity;
for(let i=0;i<120;i++){assert.equal(fixture.upload(a,b),9);assert.equal(fixture.capacity,cap);}
assert.equal(allocations.length,start+1);assert.equal(fixture.upload(a),3);assert.deepEqual(uploads.at(-1).data,a);const beforeEmpty=uploads.length;assert.equal(fixture.upload(),0);assert.equal(uploads.length,beforeEmpty);assert.equal(fixture.upload(new Float32Array(2700)),300);assert.equal(allocations.length,start+2);assert(fixture.capacity>cap);
console.log('PASS streaming GPU buffer: 120 steady frames without allocation, exact prefix, empty and growth');
