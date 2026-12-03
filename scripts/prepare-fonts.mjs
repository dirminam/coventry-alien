import {mkdir,writeFile} from 'node:fs/promises';
const directory=new URL('../assets/fonts/',import.meta.url);
await mkdir(directory,{recursive:true});
const families=[
 ['Orbitron','orbitron','600..800',['latin']],
 ['Exo 2','exo2','500..700',['latin','latin-ext','cyrillic']],
 ['Space Grotesk','spacegrotesk','400..500',['latin','latin-ext']],
 ['Rajdhani','rajdhani','500',['latin']],
 ['Vazirmatn','vazirmatn','400..800',['arabic','latin']],
 ['Noto Sans Arabic','notosansarabic','400..700',['arabic','latin']]
];
const ua='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Safari/537.36';
async function response(url){
 for(let attempt=0;attempt<3;attempt++){
  try{const result=await fetch(url,{headers:{'User-Agent':ua},signal:AbortSignal.timeout(15000)});if(result.ok)return result;if(attempt===2)throw Error(result.status+' '+url);}
  catch(error){if(attempt===2)throw error;}
 }
}
const css=await Promise.all(families.map(async ([name,id,weight,subsets])=>{
 const source=await (await response('https://fonts.googleapis.com/css2?family='+encodeURIComponent(name)+':wght@'+weight+'&display=swap')).text();
 const output=[];
 for(const [,subset,body] of source.matchAll(/\/\* ([a-z-]+) \*\/\s*(@font-face\s*\{[^}]+\})/g)){
  if(!subsets.includes(subset))continue;
  const original=body.match(/https:\/\/fonts\.gstatic\.com\/[^)]+/)[0];
  const file=id+'-'+subset+'.woff2';
  const bytes=Buffer.from(await (await response(original)).arrayBuffer());
  if(bytes.toString('ascii',0,4)!=='wOF2')throw Error('Invalid WOFF2 '+file);
  await writeFile(new URL(file,directory),bytes);
  output.push(body.replace(original,file));
 }
 if(output.length!==subsets.length)throw Error('Missing subsets for '+name);
 const licence=await (await response('https://raw.githubusercontent.com/google/fonts/main/ofl/'+id+'/OFL.txt')).text();
 if(!licence.includes('SIL OPEN FONT LICENSE'))throw Error('Missing licence for '+name);
 await writeFile(new URL(id+'-OFL.txt',directory),licence);
 return output.join('\n');
}));
await writeFile(new URL('fonts.css',directory),css.join('\n')+'\n');
