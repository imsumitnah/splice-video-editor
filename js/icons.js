(()=>{
const I={
'Add videos':'M3 6h12v12H3zM15 10l6-3v10l-6-3M9 9v6M6 12h6',
'Add music':'M9 18V5l11-2v13M9 18a3 2 0 1 1-6 0a3 2 0 1 1 6 0M20 16a3 2 0 1 1-6 0a3 2 0 1 1 6 0',
'Remove music':'M9 18V9M9 18a3 2 0 1 1-6 0a3 2 0 1 1 6 0M4 4l16 16',
'Export video':'M12 15V3M7 8l5-5 5 5M4 15v6h16v-6',
'Save video':'M12 3v12M7 10l5 5 5-5M4 21h16',
'Save frame':'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0a4 4 0 1 1 8 0',
'Undo':'M9 5L4 10l5 5M4 10h10a6 6 0 0 1 0 12h-3',
'Redo':'M15 5l5 5-5 5M20 10H10a6 6 0 0 0 0 12h3',
'Play':'M7 4l13 8-13 8z',
'Pause':'M8 4v16M16 4v16',
'Stop':'M6 6h12v12H6z',
'Cancel export':'M5 5l14 14M19 5L5 19',
'Back 1 frame':'M18 5l-9 7 9 7zM6 5v14',
'Forward 1 frame':'M6 5l9 7-9 7zM18 5v14',
'Full screen':'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
'Split at playhead':'M9 7a3 3 0 1 1-6 0a3 3 0 1 1 6 0M9 17a3 3 0 1 1-6 0a3 3 0 1 1 6 0M8.5 9L20 18M8.5 15L20 6',
'Move left':'M20 12H4M10 6l-6 6 6 6',
'Move right':'M4 12h16M14 6l6 6-6 6',
'Duplicate':'M9 9h12v12H9zM15 9V3H3v12h6',
'Rotate':'M20 12a8 8 0 1 1-3-6.2M17 2v4h-4',
'Flip':'M12 3v18M8 7l-5 10h5zM16 7l5 10h-5z',
'Delete clip':'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6'};
const svg=n=>'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block"><path d="'+I[n]+'"/></svg>';
function decorate(){
  for(const el of document.querySelectorAll('button,label.add')){
    const node=[...el.childNodes].find(x=>x.nodeType===3&&I[x.textContent.trim()]);
    if(!node)continue;
    const n=node.textContent.trim(),t=document.createElement('template');t.innerHTML=svg(n);
    el.querySelectorAll('svg').forEach(s=>s.remove());node.replaceWith(t.content);
    el.dataset.name=el.title=n;el.setAttribute('aria-label',n);
  }
}
const tip=document.createElement('div');
tip.style.cssText='position:fixed;z-index:20;background:#1c2533;color:#fff;border:1px solid #f4c430;border-radius:4px;padding:3px 8px;font-size:13px;pointer-events:none;white-space:nowrap';
tip.hidden=true;document.body.append(tip);
let timer;
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-name]');if(!el)return;
  const r=el.getBoundingClientRect();
  tip.textContent=el.dataset.name;tip.hidden=false;
  tip.style.left=Math.max(4,Math.min(r.left,innerWidth-tip.offsetWidth-4))+'px';
  tip.style.top=(r.bottom+44>innerHeight?r.top-32:r.bottom+6)+'px';
  clearTimeout(timer);timer=setTimeout(()=>tip.hidden=true,1500);
},true);
new MutationObserver(decorate).observe(document.body,{childList:true,subtree:true});
decorate();
})();
