// Run before sending anything in:  node tools/check.mjs
// It reads every file for mistakes and makes sure the twelve plots are all still there.
import {readdirSync,readFileSync,existsSync} from 'node:fs';import {execFileSync} from 'node:child_process';
const root=new URL('..',import.meta.url).pathname;let bad=0;const no=m=>{bad++;console.log('PROBLEM  '+m)};
for(const d of['','engine/','world/','plots/'])for(const f of readdirSync(root+d||root))if(f.endsWith('.js')){const s=readFileSync(root+d+f,'utf8');
 try{execFileSync('node',['--check','--input-type=module'],{input:s,stdio:['pipe','ignore','pipe']})}catch(e){no(`${d}${f} has a typing mistake:\n${String(e.stderr).split('\n').slice(0,4).join('\n')}`)}
 if(/^(<{7}|>{7}|={7})/m.test(s))no(`${d}${f} still has a half-finished merge in it`);
 for(const m of s.matchAll(/(?:from\s*|import\s*)['"](\.[^'"]+)['"]/g))if(!existsSync(new URL(m[1],'file://'+root+d+f)))no(`${d}${f} asks for ${m[1]}, which isn't there`)}
for(let i=1;i<=12;i++){const f=`plots/plot-${String(i).padStart(2,'0')}.js`;if(!existsSync(root+f)){no(f+' is missing');continue}const s=readFileSync(root+f,'utf8');if(!/export default/.test(s))no(f+' needs "export default {name, by, build}"')}
console.log(bad?`\n${bad} to fix.`:'All good.');process.exit(bad?1:0);
