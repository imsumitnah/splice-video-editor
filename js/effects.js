const prev=document.createElement('canvas'),pg=prev.getContext('2d'),pics={};let into=false;
function drawExtras(c,W,H){
  const img=pics[c.pic],mode=c.picmode??'corner';
  if(img&&img.width&&mode){const k=mode==='full'?Math.min(W/img.width,H/img.height):Math.min(W*.35/img.width,H*.35/img.height),w=img.width*k,h=img.height*k;g.drawImage(img,mode==='full'?(W-w)/2:W*.03,mode==='full'?(H-h)/2:H*.03,w,h)}
  if(c.sticker){g.font=Math.round(W/9)+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(c.sticker,W*.9,H*.14)}
  const p=(v.currentTime-c.in)/c.speed/.6,k=c.trans;
  if(!playing||!into||!k||p>=1)return;
  const q=Math.max(0,p);g.save();
  if(k==='dissolve'){g.globalAlpha=1-q;g.drawImage(prev,0,0)}
  if(k==='wipe')g.drawImage(prev,q*W,0,W*(1-q),H,q*W,0,W*(1-q),H);
  if(k==='slide')g.drawImage(prev,-q*W,0);
  if(k==='black'){if(q<.5){g.drawImage(prev,0,0);g.globalAlpha=q*2}else g.globalAlpha=2-q*2;g.fillStyle='#000';g.fillRect(0,0,W,H)}
  g.restore();
}
