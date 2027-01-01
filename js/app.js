function save(name,blob){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
const $=id=>document.getElementById(id),cv=$('screen'),g=cv.getContext('2d');
const v=document.createElement('video');v.playsInline=true;v.preload='auto';
const m=new Audio();m.loop=true;let mg,hist=['[]'],hi=0;
function marks(){$('undo').disabled=!hi;$('redo').disabled=hi>=hist.length-1}
function commit(){const s=JSON.stringify(clips);if(s!==hist[hi]){hist.length=hi+1;hist.push(s);hi++}marks()}
function refresh(at){draw();if(!clips.length){job++;busy=false;cur=0;T=0;v.removeAttribute('src');v.load()}else goto(at)}
function step(d){if(rec||!hist[hi+d])return;stop();hi+=d;clips=JSON.parse(hist[hi]);marks();refresh(T)}
function music(){if(!m.src)return;if(m.duration)m.currentTime=T%m.duration;m.play().catch(()=>{})}
let clips=[],sel=0,T=0,cur=0,playing=false,rec=null,job=0,busy=false,ac,gain,dest;
const len=c=>(c.out-c.in)/c.speed,total=()=>clips.reduce((s,c)=>s+len(c),0),startOf=i=>clips.slice(0,i).reduce((s,c)=>s+len(c),0);
const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const once=(el,ev)=>new Promise((ok,no)=>{const done=e=>{el.removeEventListener(ev,done);el.removeEventListener('error',done);e.type==='error'?no(e):ok()};el.addEventListener(ev,done);el.addEventListener('error',done)});
function audio(){if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();gain=ac.createGain();dest=ac.createMediaStreamDestination();ac.createMediaElementSource(v).connect(gain);gain.connect(ac.destination);gain.connect(dest);mg=ac.createGain();ac.createMediaElementSource(m).connect(mg);mg.connect(ac.destination);mg.connect(dest)}mg.gain.value=+$('mvol').value;ac.resume()}
async function show(i,at){
  const c=clips[i],me=++job;if(!c)return;busy=true;cur=i;
  try{
    if(v.src!==c.url){v.src=c.url;await once(v,'loadeddata')}
    if(me!==job)return;
    if(Math.abs(v.currentTime-at)>.01){const p=once(v,'seeked');v.currentTime=at;await p}
    if(me!==job)return;
    v.playbackRate=c.speed;if(gain)gain.gain.value=c.volume;
  }catch(e){$('msg').textContent='This clip could not be played. Delete it or try an MP4.';stop()}
  if(me===job)busy=false;
}
function goto(t){T=Math.max(0,Math.min(t,total()));let i=0,a=0;while(i<clips.length-1&&T>=a+len(clips[i]))a+=len(clips[i++]);return show(i,clips[i]?clips[i].in+(T-a)*clips[i].speed:0)}
async function play(){
  if(!clips.length)return;audio();playing=true;into=false;$('play').textContent='Pause';
  await goto(T>=total()-.05?0:T);if(playing){v.play().catch(stop);music()}
}
function stop(){
  playing=false;v.pause();m.pause();$('play').textContent='Play';
  if(rec){const r=rec;rec=null;if(r.state!=='inactive')r.stop();lock(false)}
}
async function next(){
  if(cur>=clips.length-1){T=total();stop();return}
  busy=true;v.pause();m.pause();prev.width=cv.width;prev.height=cv.height;pg.drawImage(cv,0,0);into=true;if(rec&&rec.state==='recording')rec.pause();
  await show(cur+1,clips[cur+1].in);
  if(!playing)return;
  await v.play().catch(stop);if(playing&&m.src)m.play().catch(()=>{});if(rec&&rec.state==='paused')rec.resume();
}
function frame(){
  const c=clips[cur],W=cv.width,H=cv.height;
  if(playing&&!busy&&c){T=startOf(cur)+Math.max(0,v.currentTime-c.in)/c.speed;if(v.currentTime>=c.out-.03||v.ended)next()}
  if(!busy||!c){g.filter='none';g.fillStyle='#000';g.fillRect(0,0,W,H)}
  if(c&&!busy&&v.videoWidth){
    const turn=(c.rot||0)%180,k=Math.min(W/(turn?v.videoHeight:v.videoWidth),H/(turn?v.videoWidth:v.videoHeight)),w=v.videoWidth*k,h=v.videoHeight*k;
    g.save();g.translate(W/2,H/2);g.rotate((c.rot||0)*Math.PI/180);g.scale(c.flip?-1:1,1);g.filter=c.look;g.drawImage(v,-w/2,-h/2,w,h);g.restore();
    if(c.text)drawText(c,W,H);drawExtras(c,W,H);
    const t=(v.currentTime-c.in)/c.speed,f=c.fade||'',a=Math.max(0,Math.min(1,f.includes('in')?t/.7:1,f.includes('out')?(len(c)-t)/.7:1));
    if(playing){g.fillStyle='rgba(0,0,0,'+(1-a)+')';g.fillRect(0,0,W,H)}
    if(gain)gain.gain.value=c.volume*(playing?a:1);
  }
  $('seek').max=total();$('seek').value=T;$('time').textContent=fmt(T)+' / '+fmt(total());
  requestAnimationFrame(frame);
}
function draw(){
  sel=Math.max(0,Math.min(sel,clips.length-1));const c=clips[sel];
  $('strip').replaceChildren(...clips.map((x,i)=>{const b=document.createElement('button');b.textContent=(i+1)+'. '+x.name+' ('+len(x).toFixed(1)+' s)';b.style.width=Math.max(90,len(x)*+$('zoom').value)+'px';b.className=i===sel?'on':'';b.onclick=()=>{stop();sel=i;draw();goto(startOf(i))};return b}));
  $('tools').disabled=!c;$('export').disabled=!c;
  if(!c)return;
  for(const k of ['in','out']){$(k).min=0;$(k).max=c.dur;$(k).value=c[k];$(k+'V').textContent=c[k].toFixed(2)+' s'}
  $('speed').value=c.speed;$('vol').value=c.volume;$('look').value=c.look;$('text').value=c.text;$('pos').value=c.pos;$('fade').value=c.fade||'';$('font').value=c.font||'Barlow Condensed';$('size').value=c.size||1;$('color').value=c.color||'#ffffff';$('style').value=c.style||'outline';$('anim').value=c.anim||'';$('trans').value=c.trans||'';$('sticker').value=c.sticker||'';$('picmode').value=c.picmode??'corner';
}
function lock(on){for(const id of ['files','ratio','export','seek','music','mdel','undo','redo'])$(id).disabled=on;if(!on)marks();$('tools').disabled=on;$('strip').inert=on}
$('files').onchange=async e=>{
  for(const f of [...e.target.files]){
    $('msg').textContent='Loading '+f.name+'…';
    const url=URL.createObjectURL(f),p=document.createElement('video');p.preload='metadata';p.muted=true;
    try{let w=once(p,'loadedmetadata');p.src=url;await w;
      if(p.duration===Infinity){w=once(p,'seeked');p.currentTime=1e9;await w}
      clips.push({url,name:f.name,dur:p.duration,in:0,out:p.duration,speed:1,volume:1,look:'none',text:'',pos:.88});
      $('msg').textContent='Added '+f.name+'.';
    }catch(x){$('msg').textContent=f.name+' could not be opened. Try an MP4 or WebM file.'}
  }
  e.target.value='';commit();draw();goto(T);
};
for(const k of ['in','out'])$(k).oninput=e=>{stop();const c=clips[sel],n=+e.target.value;c[k]=k==='in'?Math.min(n,c.out-.1):Math.max(n,c.in+.1);c.in=Math.max(0,c.in);c.out=Math.min(c.dur,c.out);draw();T=startOf(sel)+(k==='out'?len(c):0);show(sel,k==='in'?c.in:c.out-.04)};
for(const [id,k,num] of [['speed','speed',1],['vol','volume',1],['look','look'],['text','text'],['pos','pos',1],['fade','fade'],['font','font'],['size','size',1],['color','color'],['style','style'],['anim','anim'],['trans','trans'],['sticker','sticker'],['picmode','picmode']])$(id).oninput=e=>{const c=clips[sel];c[k]=num?+e.target.value:e.target.value;if(cur===sel){v.playbackRate=c.speed;if(gain)gain.gain.value=c.volume}if(k==='speed'){stop();draw();goto(startOf(sel))}};
$('split').onclick=()=>{
  stop();const c=clips[cur],at=c&&c.in+(T-startOf(cur))*c.speed;
  if(!c||at<c.in+.1||at>c.out-.1){$('msg').textContent='Move the playhead inside a clip, then split.';return}
  clips.splice(cur,1,{...c,out:at},{...c,in:at});sel=cur+1;commit();draw();goto(T);
};
function move(d){const j=sel+d;if(j<0||j>=clips.length)return;stop();[clips[sel],clips[j]]=[clips[j],clips[sel]];sel=j;commit();draw();goto(startOf(j))}
$('left').onclick=()=>move(-1);$('right').onclick=()=>move(1);
$('del').onclick=()=>{stop();clips.splice(sel,1);commit();refresh(startOf(sel))};
$('dup').onclick=()=>{stop();clips.splice(sel+1,0,{...clips[sel]});sel++;commit();refresh(startOf(sel))};
for(const [id,change] of [['rot',c=>c.rot=((c.rot||0)+90)%360],['flip',c=>c.flip=!c.flip]])$(id).onclick=()=>{stop();change(clips[sel]);commit();goto(startOf(sel))};
$('tools').addEventListener('change',commit);
$('zoom').oninput=draw;
$('preset').onchange=e=>{const c=clips[sel],p={open:['Bebas Neue',2.2,'shadow',.5,'pop','My video'],lower:['Barlow Condensed',1,'box',.88,'slide','Your name'],end:['Playfair Display',1.3,'plain',.5,'fade','Thanks for watching']}[e.target.value];e.target.value='';if(!p)return;[c.font,c.size,c.style,c.pos,c.anim]=p;c.text=c.text||p[5];commit();draw()};
$('pic').onchange=e=>{const f=e.target.files[0];if(!f)return;const u=URL.createObjectURL(f),i=new Image();i.src=u;pics[u]=i;clips[sel].pic=u;commit();e.target.value=''};
for(const [id,d] of [['back',-1],['fwd',1]])$(id).onclick=()=>{if(rec||!clips.length)return;stop();goto(T+d/30)};
$('stopb').onclick=()=>{stop();goto(0)};
$('full').onclick=()=>{if(cv.requestFullscreen)cv.requestFullscreen().catch(()=>{});else $('msg').textContent='Full screen is not available in this browser.'};
$('snap').onclick=()=>cv.toBlob(b=>save('frame.png',b));
$('undo').onclick=()=>step(-1);$('redo').onclick=()=>step(1);
$('music').onchange=e=>{const f=e.target.files[0];if(!f)return;stop();m.src=URL.createObjectURL(f);$('mbox').hidden=false;$('msg').textContent='Music added: '+f.name+'.';e.target.value=''};
$('mvol').oninput=e=>{if(mg)mg.gain.value=+e.target.value};
$('mdel').onclick=()=>{stop();m.removeAttribute('src');m.load();$('mbox').hidden=true};
document.addEventListener('keydown',e=>{
  if(rec||/INPUT|SELECT|BUTTON/.test(e.target.tagName))return;
  const k=e.key.toLowerCase();
  if((e.ctrlKey||e.metaKey)&&k==='z'){e.preventDefault();step(e.shiftKey?1:-1)}
  else if(e.ctrlKey||e.metaKey)return;
  else if(k===' '){e.preventDefault();$('play').click()}
  else if(k==='s')$('split').click();
  else if(k==='delete'&&clips.length)$('del').click();
});
$('play').onclick=()=>{if(rec){stop();return}playing?stop():play()};
$('seek').oninput=e=>{stop();goto(+e.target.value);sel=cur;draw()};
$('ratio').onchange=e=>{[cv.width,cv.height]=e.target.value.split('x').map(Number)};
$('export').onclick=async()=>{
  if(!window.MediaRecorder||!cv.captureStream){$('msg').textContent='This browser cannot export video. Try Chrome or Edge.';return}
  stop();audio();lock(true);T=0;await goto(0);
  const type=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/webm;codecs=vp9,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));
  const stream=new MediaStream([...cv.captureStream(30).getVideoTracks(),...dest.stream.getAudioTracks()]),parts=[];
  const r=new MediaRecorder(stream,type?{mimeType:type,videoBitsPerSecond:6e6}:{});
  r.ondataavailable=e=>parts.push(e.data);
  r.onstop=()=>{const complete=T>=total()-.3;if(!complete){$('msg').textContent='Export cancelled.';return}finish(new Blob(parts,{type:r.mimeType}))};
  rec=r;r.start(500);into=false;playing=true;$('play').textContent='Cancel export';music();
  $('msg').textContent='Exporting in real time. Keep this tab open and visible.';
  v.play().catch(stop);
};
async function finish(blob){
  const name='my-video.'+(blob.type.includes('mp4')?'mp4':'webm'),p=document.createElement('video');
  p.controls=true;p.src=URL.createObjectURL(blob);
  const b=document.createElement('button');b.className='go';b.textContent='Save video';b.hidden=true;
  $('result').replaceChildren(p,document.createElement('br'),b);$('msg').textContent='Your video is ready.';
  b.hidden=false;b.onclick=()=>save(name,blob);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&rec){stop();$('msg').textContent='Export stopped because the tab was hidden. Export again and keep it open.'}});
draw();frame();
