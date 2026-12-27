const $=s=>document.querySelector(s),app=$('#app');
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function btn(label,fn,cls){const b=el('button',cls,label);b.onclick=fn;return b}
const colors=['#2f5d42','#9c3c5c','#2b6470','#7a5334','#54487c','#6d7a2e'];
let books=['Make It Or Fake It','MIKI','Dead Ball','House Ologun','Ink and Ivory','Off Camera'].map((t,i)=>({title:t,c:colors[i],blocks:[{type:'text',text:'Once upon a chapter…'}],stickers:[],comments:[]}));
let db,cur=null,reading=false,timer;
function save(){clearTimeout(timer);timer=setTimeout(()=>{try{db.transaction('s','readwrite').objectStore('s').put(books,'books')}catch(e){alertBar()}},400)}
function alertBar(){if(!$('#warn'))app.prepend(Object.assign(el('p','', 'Saving isn’t available in this browser, so changes will be lost on refresh.'),{id:'warn'}))}
function pick(fn){const f=$('#file');f.value='';f.onchange=()=>{const file=f.files[0];if(!file)return;const img=new Image(),u=URL.createObjectURL(file);img.onload=()=>{const k=Math.min(1,1200/img.width),c=el('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);fn(c.toDataURL('image/webp',.8));save();render()};img.src=u};f.click()}
function field(o,k,cls){const d=el('div',cls,o[k]);if(!reading){d.contentEditable=true;d.oninput=()=>{o[k]=d.innerText;save()}}return d}
function photo(o,k){const b=el('button','ph');if(o[k]){const i=el('img');i.src=o[k];i.alt='Story photo';b.append(i)}else b.textContent=reading?'🌿':'Add photo';if(!reading)b.onclick=()=>pick(u=>o[k]=u);return b}
const make={
 text:()=>({text:'Write your scene here…'}),
 ig:()=>({user:'zomo',img:'',caption:'caption this ✨',likes:'2,041 likes'}),
 tw:()=>({user:'@forestfan',text:'WAIT did anyone else see that?!',reply:'@bookfairy: screaming.'}),
 chat:()=>({text:'u up?',me:false}),
 grid:()=>({a:'',b:'',c:'',d:'',e:'',f:''})
};
const names={text:'Story text',ig:'Instagram post',tw:'Tweet thread',chat:'Text message',grid:'Photo grid'};
function block(b,i){const d=el('div','blk '+b.type+(b.me?' me':''));
 if(b.type==='ig'){d.append(field(b,'user'),photo(b,'img'),el('div','','♡ 💬 ➤'),field(b,'likes'),field(b,'caption'))}
 else if(b.type==='tw')d.append(field(b,'user'),field(b,'text'),field(b,'reply'));
 else if(b.type==='grid'){const g=el('div','grid');'abcdef'.split('').forEach(k=>g.append(photo(b,k)));d.append(g)}
 else d.append(field(b,'text'));
 if(!reading){if(b.type==='chat')d.append(btn('Switch side',()=>{b.me=!b.me;save();render()},'edit'));const x=btn('×',()=>{cur.blocks.splice(i,1);save();render()},'x');x.ariaLabel='Delete block';d.append(x)}
 return d}
function sticker(s,i,page){const d=el('div','st',s.img?null:s.e);if(s.img){const m=el('img');m.src=s.img;m.alt='Sticker';d.append(m)}d.style.left=s.x+'%';d.style.top=s.y+'px';
 if(!reading){d.title='Drag to move, double-click to remove';d.onpointerdown=e=>{d.setPointerCapture(e.pointerId);d.onpointermove=m=>{const r=page.getBoundingClientRect();s.x=Math.max(0,Math.min(85,(m.clientX-r.left-30)/r.width*100));s.y=Math.max(0,m.clientY-r.top-30);d.style.left=s.x+'%';d.style.top=s.y+'px'}};d.onpointerup=()=>{d.onpointermove=null;save()};d.ondblclick=()=>{cur.stickers.splice(i,1);save();render()}}
 return d}
function addSticker(o){cur.stickers.push({x:70,y:20,...o});save();render()}
function shelf(){app.append(el('h2','','My bookshelf'));const g=el('div','shelf');
 books.forEach(b=>{const k=el('button','book',b.title);k.style.setProperty('--c',b.c);if(b.cover)k.style.backgroundImage=`url(${b.cover})`;k.onclick=()=>{cur=b;reading=false;render();app.scrollIntoView()};g.append(k)});
 const bar=el('div','bar');bar.style.marginTop='36px';bar.append(btn('+ New book',()=>{books.push({title:'Untitled',c:colors[books.length%6],blocks:[],stickers:[],comments:[]});cur=books.at(-1);save();render()}));app.append(g,bar)}
function story(){const top=el('div','bar');top.append(btn('← Shelf',()=>{cur=null;render()}),btn(reading?'Edit':'Read mode',()=>{reading=!reading;render()}));
 const h=el('h2');h.append(field(cur,'title'));
 const tools=el('div','bar edit');Object.keys(make).forEach(t=>tools.append(btn('+ '+names[t],()=>{cur.blocks.push({type:t,...make[t]()});save();render()})));
 const deco=el('div','bar edit');['🦋','🍄','🌸','🧚','🐸','🦌'].forEach(e=>deco.append(btn(e,()=>addSticker({e}))));
 deco.append(btn('Upload sticker',()=>pick(img=>cur.stickers.push({img,x:70,y:20}))),btn('Cover photo',()=>pick(u=>cur.cover=u)),btn('Page background',()=>pick(u=>cur.bg=u)),btn('Clear background',()=>{delete cur.bg;save();render()}));
 const page=el('article');page.id='page';if(cur.bg)page.style.backgroundImage=`url(${cur.bg})`;page.append(h);
 cur.blocks.forEach((b,i)=>page.append(block(b,i)));cur.stickers.forEach((s,i)=>page.append(sticker(s,i,page)));
 const com=el('section','blk');com.append(el('h3','','Comments'));cur.comments.forEach(c=>com.append(el('p','',c)));
 const inp=el('input');inp.placeholder='Leave a note';inp.ariaLabel='Comment';inp.style.cssText='width:100%;padding:10px;margin-bottom:8px';
 com.append(inp,btn('Post comment',()=>{if(inp.value.trim()){cur.comments.push(inp.value.trim());save();render();petals()}}));
 app.append(top,tools,deco,page,com)}
let shown;
function render(){const y=scrollY,same=shown===cur;shown=cur;app.textContent='';app.className=reading?'read':'';cur?story():shelf();const p=$('#page');if(p&&same){p.style.animation='none';scrollTo(0,y)}}
function petals(){for(let i=0;i<18;i++){const p=el('i','petal');p.style.left=Math.random()*100+'vw';p.style.animationDelay=Math.random()*2+'s';document.body.append(p);setTimeout(()=>p.remove(),11000)}}
for(let i=0;i<18;i++){const f=el('i','fly');f.style.cssText=`left:${Math.random()*95}%;top:${Math.random()*90}%;animation-delay:-${Math.random()*7}s`;$('#hero').append(f)}
$('#hero').onpointermove=e=>$('#layer').style.transform=`translateX(${(e.clientX/innerWidth-.5)*-30}px)`;
try{const r=indexedDB.open('zomo-library',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>{db=r.result;const g=db.transaction('s').objectStore('s').get('books');g.onsuccess=()=>{if(g.result)books=g.result;render()}};r.onerror=()=>{render();alertBar()}}catch(e){render();alertBar()}
petals();
const root=document.documentElement,theme=root.dataset.theme,on={night:false,rain:false,sound:false};
let ac,fallGain,rainGain,chirpGain;
function noise(type,freq,brown){const n=ac.sampleRate*3,buf=ac.createBuffer(1,n,ac.sampleRate),d=buf.getChannelData(0);let last=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;last=(last+.02*w)/1.02;d[i]=brown?last*3.5:w}const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=buf;s.loop=true;f.type=type;f.frequency.value=freq;g.gain.value=0;s.connect(f).connect(g).connect(ac.destination);s.start();return g}
function chirp(){if(!on.sound||!on.night)return;const t=ac.currentTime;for(let i=0;i<4;i++){const s=t+i*.07;chirpGain.gain.setValueAtTime(.04,s);chirpGain.gain.setValueAtTime(0,s+.035)}}
function audio(){if(!ac){if(!on.sound)return;ac=new(window.AudioContext||window.webkitAudioContext)();fallGain=noise('lowpass',900,true);rainGain=noise('highpass',2500);const o=ac.createOscillator();chirpGain=ac.createGain();chirpGain.gain.value=0;o.frequency.value=4300;o.connect(chirpGain).connect(ac.destination);o.start();setInterval(chirp,900)}ac.resume();fallGain.gain.value=on.sound?.25:0;rainGain.gain.value=on.sound&&on.rain?.08:0}
Object.keys(on).forEach(k=>$('#'+k).onclick=e=>{on[k]=!on[k];e.currentTarget.setAttribute('aria-pressed',on[k]);
if(k==='night'){document.body.classList.toggle('night',on.night);}
if(k==='rain'){document.querySelectorAll('.drop').forEach(d=>d.remove());if(on.rain)for(let i=0;i<70;i++){const d=el('i','drop');d.style.left=Math.random()*100+'vw';d.style.animationDelay=-Math.random()+'s';document.body.append(d)}}
audio()});

