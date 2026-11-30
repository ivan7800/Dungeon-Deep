import {mkdirSync,copyFileSync,readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {resolve} from 'node:path';
// Fixed destination; no recursive deletion or copying private files.
const dest=resolve('dist');mkdirSync(dest,{recursive:true});
const sw=readFileSync('sw.js','utf8');const match=sw.match(/const FILES=(\[[^\n]+\]);/);if(!match)throw Error('No se encontró el inventario de runtime');
const files=JSON.parse(match[1].replaceAll("'",'"'));
const expected=new Set([...files,'sw.js','.nojekyll']);for(const name of readdirSync(dest))if(!expected.has(name))throw Error('Archivo inesperado en dist/: '+name+'. Limpia el directorio de salida antes de construir.');
for(const file of [...files,'sw.js']){if(!/^[a-z0-9][a-z0-9.-]*$/i.test(file))throw Error('Ruta inesperada: '+file);copyFileSync(file,resolve(dest,file));}
writeFileSync(resolve(dest,'.nojekyll'),'');console.log(`Publicación: ${files.length+2} archivos en dist/`);
