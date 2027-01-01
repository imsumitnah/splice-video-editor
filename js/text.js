function drawText(c,W,H){
  const t=playing?Math.max(0,(v.currentTime-c.in)/c.speed):99,p=Math.min(1,t/.6),an=c.anim||'',st=c.style||'outline',col=c.color||'#ffffff';
  let s=Math.round(W/18*(c.size||1)),y=H*c.pos,text=c.text;
  g.save();
  if(an==='fade')g.globalAlpha=p;
  if(an==='slide'){g.globalAlpha=p;y+=(1-p)*(1-p)*H*.15}
  if(an==='wave')y-=Math.abs(Math.sin(t*5))*(playing?s*.35:0);
  g.font=(c.font==='Pacifico'||c.font==='Bebas Neue'?'400 ':'700 ')+s+'px "'+(c.font||'Barlow Condensed')+'",sans-serif';
  g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  const full=Math.min(g.measureText(text).width,W*.9);
  if(an==='type'){const parts=window.Intl&&Intl.Segmenter?[...new Intl.Segmenter().segment(text)].map(x=>x.segment):Array.from(text);text=parts.slice(0,Math.floor(t*14)).join('')}
  if(an==='pop'){const k=p<.7?p/.7*1.2:1.2-(p-.7)/.3*.2;g.translate(W/2,y);g.scale(k,k);g.translate(-W/2,-y)}
  if(st==='box'){g.fillStyle='rgba(0,0,0,.65)';g.fillRect(W/2-full/2-s*.35,y-s*.75,full+s*.7,s*1.5)}
  if(st==='outline'){g.strokeStyle=col==='#000000'?'#fff':'#000';g.lineWidth=s/7;g.strokeText(text,W/2,y,W*.9)}
  if(st==='shadow'){g.shadowColor='rgba(0,0,0,.85)';g.shadowBlur=s/6;g.shadowOffsetX=g.shadowOffsetY=s/12}
  if(st==='glow'){g.shadowColor=col;g.shadowBlur=s/2;g.fillStyle=col;g.fillText(text,W/2,y,W*.9)}
  g.fillStyle=col;g.fillText(text,W/2,y,W*.9);g.restore();
}
