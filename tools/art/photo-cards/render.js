// node render.js <preview|game> [plant,plant] [levels like 0123]   (needs playwright)
const {chromium}=require('playwright'),fs=require('fs'),dir=__dirname;
const [mode='preview',ids='',lv='0123']=process.argv.slice(2);
const S={};for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.png'))){const b=Buffer.alloc(24),h=fs.openSync(dir+'/'+f,'r');fs.readSync(h,b,0,24,0);fs.closeSync(h);S[f]=[b.readUInt32BE(16),b.readUInt32BE(20)]}
fs.writeFileSync(dir+'/sizes.js','const SIZE='+JSON.stringify(S));fs.mkdirSync(dir+'/out',{recursive:true});
(async()=>{const b=await chromium.launch(),scale=mode=='game'?.75:1;
 const probe=await b.newPage();await probe.goto('file://'+dir+'/cards.html');const all=await probe.evaluate(()=>Object.keys(PLANTS));await probe.close();
 const jobs=[];for(const id of ids?ids.split(','):all)for(const L of lv)for(const layer of mode=='game'?['back','top']:['all'])jobs.push([id,+L,layer]);
 await Promise.all([0,1,2,3].map(async()=>{const p=await b.newPage({viewport:{width:1600,height:2120},deviceScaleFactor:scale});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+dir+'/cards.html');
  for(let j;j=jobs.shift();){const ok=await p.evaluate(async([id,L,layer])=>{if(!PLANTS[id]?.cards[L])return false;await document.fonts.load('800 200px "Baloo 2"','Ipê');document.body.innerHTML=card(id,L,layer);await Promise.all([...document.querySelectorAll('image')].map(i=>{const m=new Image;m.src=i.getAttribute('href');return m.decode().catch(()=>console.log('missing'))}));return true},j);if(!ok)continue;await p.waitForTimeout(250);await p.screenshot({path:`${dir}/out/${j[0]}-${j[1]}-${j[2]}.png`,omitBackground:true})}}));
 await b.close()})();
