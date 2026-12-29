(() => {
'use strict';
const $ = id=>document.getElementById(id);
const text=(id,str)=>{$(id).textContent=str;};
const on=(id,event,fn)=>$(id).addEventListener(event,fn);
const click=(id,fn)=>on(id,'click',fn);
const pressed=(el,yes)=>el.setAttribute('aria-pressed',String(yes));
const pad=n=>String(n).padStart(2,'0');
const stamp=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60))+'.'+(Math.floor(t*10)%10);
const st=Score.create(), bank=[], chips=[], pictures=Array(6).fill(null);
const images=/*IMAGES*/[];
const palette=['#c5fc42','#6fcdff','#ff714e','#c49aff','#f8f5df'];
let canvas=$('out'), render, language='en', L=words.en, toastTimer;
let clock0=0, time=1.7, preview=!matchMedia('(prefers-reduced-motion: reduce)').matches;
let energy=0, pressure=0, held=false, dragging=0, selected=0, color, lastTag='', lastFrame=0;
let ac, buffer, analyser, low, samples, audioSource, fileName='', fileVersion=0, loading=false;
let imageSlot=0, updateId=0, moveTimer;
function say(key){
  text('toast',L[key]); $('toast').hidden=false;
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3600);
}
function fallback(){
  const old=canvas;
  canvas=old.cloneNode(false);
  old.replaceWith(canvas);
  render=wireRenderer(canvas);
  text('engine','Canvas 2D');say('fallback');
}
try {
  render=renderer(canvas,$('glsl').textContent);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback();},{once:true});
} catch(err) {console.warn(err);fallback();}
function setColor(i){
  selected=i;color=palette[i].match(/[0-9a-f]{2}/ig).map(h=>parseInt(h,16)/255);
  chips.forEach((el,j)=>pressed(el,j===i));
}
for(let i=0;i<6;i++){
  const el=document.createElement('button');el.className='cue';
  el.innerHTML='<img alt=""><kbd>'+(i+1)+'</kbd><div class="caption"><b></b><span class="at">'+stamp(Score.starts[i])+'</span></div>';
  el.querySelector('img').src=images[i];
  el.onclick=()=>choose(i);$('bank').append(el);bank.push(el);
  if(i){const mark=document.createElement('i');mark.style.left=Score.starts[i]*100/60+'%';$('ticks').append(mark);}
}
palette.forEach((hex,i)=>{
  const el=document.createElement('button');el.style.backgroundColor=hex;el.onclick=()=>setColor(i);
  $('swatches').append(el);chips.push(el);
});
setColor(0);
function styleRange(el){
  el.style.setProperty('--pct',100*(+el.value-el.min)/(el.max-el.min)+'%');
}
function updateRanges(){
  for(const id of ['speed','gain','hand']){
    const el=$(id);styleRange(el);
    text(id+'Val',id==='hand'?Math.round(el.value*100)+'%':Number(el.value).toFixed(2)+'×');
  }
}
function translate(){
  L=words[language];document.documentElement.lang=language;
  document.documentElement.dir=language==='ar'?'rtl':'ltr';
  text('lang',language==='en'?'العربية':'English');
  $('lang').lang=language==='en'?'ar':'en';
  document.querySelectorAll('[data-i]').forEach(el=>el.textContent=L[el.dataset.i]);
  bank.forEach((el,i)=>el.querySelector('b').textContent=L.names[i]);
  chips.forEach((el,i)=>{el.title=L.tones[i];el.setAttribute('aria-label',el.title);});
  for(const [id,k] of Object.entries({snap:'still',scrub:'position',resolution:'quality',close:'close'})){
    $(id).title=L[k];$(id).setAttribute('aria-label',L[k]);
  }
  $('tips').replaceChildren();
  L.help.forEach(([title,body])=>{
    const p=document.createElement('p'),b=document.createElement('b');
    b.textContent=title;p.append(b,body);$('tips').append(p);
  });
  lastTag='';refresh();
}
function refresh(){
  const i=st.cue, art=pictures[i];
  const over=!!buffer&&st.position>=buffer.duration;
  const tag=[i,st.blackout,st.running,st.automatic,preview,st.position===60,over,loading,updateId].join('/');
  if(tag===lastTag)return;
  lastTag=tag;
  bank.forEach((btn,j)=>pressed(btn,i===j&&!st.blackout));
  text('now',st.blackout?L.black:pad(i+1)+'  /  '+L.names[i]);
  text('mode',st.running?L.live:preview?L.idle:st.position===60?L.timeout:L.hold);
  text('blackText',st.blackout?L.reveal:L.black);
  pressed($('black'),st.blackout);pressed($('auto'),st.automatic);
  $('pause').setAttribute('aria-label',st.running?L.pause:L.resume);
  $('pause').title=st.running?L.pause:L.resume;
  text('pauseIcon',st.running?'Ⅱ':'▷');
  text('slot',L.cue+' '+pad(i+1));
  text('imgText',art?art.name:L.image);$('remove').hidden=!art;
  text('fileText',loading?L.wait:fileName||L.load);
  text('audioStatus',buffer?(over?L.audioEnd:buffer.duration>60?L.trim:L.loaded+' · '+stamp(buffer.duration)):L.quiet);
  $('eject').hidden=!buffer&&!loading;
}
function choose(i){Score.take(st,i);refresh();draw();}
function draw(){
  render(st.blackout?6:st.cue,time,energy,pressure,color,pictures[st.cue]?.surface);
}
function clock(){return (buffer&&ac)?ac.currentTime:performance.now()/1000;}
function stopSound(){
  if(audioSource){audioSource.stop();audioSource.disconnect();audioSource=null;}
}
function runSound(){
  stopSound();
  clock0=clock()-st.position;
  if(!buffer||st.position>=buffer.duration||!st.running)return;
  if(ac.state!=='running')ac.resume().catch(()=>{pause();say('error');});
  const src=ac.createBufferSource();src.buffer=buffer;
  src.connect(ac.destination);src.connect(low);
  src.start(0,st.position,Math.min(60,buffer.duration)-st.position);
  audioSource=src;
}
function pause(){
  if(st.running)Score.seek(st,clock()-clock0);
  st.running=false;stopSound();preview=false;refresh();
}
function toggle(){
  if(st.running)pause();
  else {
    if(st.position===60){time=0;st.blackout=false;}
    Score.start(st);preview=false;runSound();refresh();
  }
}
function go(){
  Score.go(st);time=energy=0;preview=false;runSound();refresh();draw();
}
function clearFile(){
  fileVersion++;pause();buffer=null;fileName='';loading=false;energy=0;updateId++;refresh();
}
async function load(file){
  if(!file)return;
  if(file.size>100*1024*1024){say('tooBig');return;}
  const token=++fileVersion;
  pause();loading=true;refresh();
  try {
    if(!ac){
      ac=new AudioContext();analyser=ac.createAnalyser();
      analyser.fftSize=2048;samples=new Float32Array(analyser.fftSize);
      low=ac.createBiquadFilter();low.type='lowpass';low.frequency.value=150;
      low.connect(analyser);
    }
    const decoded=await ac.decodeAudioData(await file.arrayBuffer());
    if(token!==fileVersion)return;
    pause();buffer=decoded;fileName=file.name;
    Score.seek(st,0);time=0;energy=0;updateId++;
  } catch {if(token===fileVersion)say('audioError');}
  finally{if(token===fileVersion){loading=false;refresh();}}
}
async function loadArt(file,i){
  if(!file)return;
  const url=URL.createObjectURL(file);
  try{
    const img=new Image();img.src=url;await img.decode();
    const surface=document.createElement('canvas');
    surface.width=1280;surface.height=720;
    const ctx=surface.getContext('2d'),ratio=Math.max(1280/img.width,720/img.height);
    const w=img.width*ratio,h=img.height*ratio;
    ctx.fillStyle='black';ctx.fillRect(0,0,1280,720);
    ctx.drawImage(img,(1280-w)/2,(720-h)/2,w,h);
    pictures[i]={name:file.name,surface};
    bank[i].querySelector('img').src=surface.toDataURL('image/jpeg',.75);
    updateId++;refresh();
  } catch {say('imageError');} finally{URL.revokeObjectURL(url);}
}
function frame(ms){
  requestAnimationFrame(frame);
  if(ms-lastFrame<1000/60-1)return;
  const dt=lastFrame?(ms-lastFrame)/1000:0;lastFrame=ms;
  if(st.running){
    const before=st.position;
    Score.seek(st,clock()-clock0);
    time+=Math.max(0,st.position-before)*Number($('speed').value);
    if(!st.running)stopSound();
  } else if(preview)time+=Math.min(.1,dt)*Number($('speed').value);
  let rms=0;
  if(audioSource&&st.running&&st.position<buffer.duration){
    analyser.getFloatTimeDomainData(samples);
    for(const x of samples)rms+=x*x;
    rms=Math.sqrt(rms/samples.length);
  }
  energy=Score.level(energy,rms,+$('gain').value,dt);
  const target=Math.max(held?1:0,dragging,+$('hand').value);
  pressure+=(target-pressure)*(1-Math.exp(-dt/(target>pressure ? .075 : .26)));
  $('bar').style.width=Math.round(energy*100)+'%';text('rms',Math.round(energy*100)+'%');
  text('clock',stamp(st.position));$('scrub').value=st.position;styleRange($('scrub'));
  refresh();draw();
}
function automatic(){
  st.automatic=!st.automatic;
  if(st.automatic)Score.seek(st,st.position);
  refresh();
}
function blackout(){
  st.blackout=!st.blackout;refresh();draw();
}
function stageUI(on){
  $('screen').classList.toggle('isolated',on);$('leave').hidden=!on;
  if(on)showExit();
}
function showExit(){
  if($('leave').hidden)return;
  $('screen').classList.add('moving');clearTimeout(moveTimer);
  moveTimer=setTimeout(()=>$('screen').classList.remove('moving'),1800);
}
async function stage(){
  const el=$('screen');
  if(document.fullscreenElement){await document.exitFullscreen();stageUI(false);}
  else if(el.classList.contains('isolated'))stageUI(false);
  else{stageUI(true);try{await el.requestFullscreen();}catch{/* CSS-only stage in restricted views. */}}
}
document.addEventListener('fullscreenchange',()=>stageUI(!!document.fullscreenElement));
click('full',stage);click('leave',stage);
click('snap',()=>{
  draw();const link=document.createElement('a');
  link.href=canvas.toDataURL('image/png');link.download='mawja-'+(st.blackout?'black':pad(st.cue+1))+'-'+Math.round(st.position*1000)+'.png';link.click();
});
click('lang',()=>{language=language==='en'?'ar':'en';translate();});
click('guide',()=>$('help').showModal());click('close',()=>$('help').close());
click('black',blackout);click('auto',automatic);click('go',go);click('pause',toggle);
click('loadAudio',()=>$('audioFile').click());click('eject',clearFile);
on('audioFile','change',ev=>{load(ev.target.files[0]);ev.target.value='';});
click('loadImage',()=>{imageSlot=st.cue;$('imgFile').click();});
on('imgFile','change',ev=>{loadArt(ev.target.files[0],imageSlot);ev.target.value='';});
click('remove',()=>{
  pictures[st.cue]=null;bank[st.cue].querySelector('img').src=images[st.cue];updateId++;refresh();
});
click('reset',()=>{
  $('gain').value=1;$('speed').value=1;$('hand').value=0;setColor(0);updateRanges();
});
for(const id of ['hand','gain','speed'])on(id,'input',updateRanges);
on('resolution','change',()=>{
  canvas.width=+$('resolution').value;canvas.height=canvas.width*9/16;$('resolution').blur();draw();
});
on('scrub','input',()=>{
  preview=false;Score.seek(st,+$('scrub').value);
  time=st.position*Number($('speed').value);runSound();refresh();draw();
});
function move(ev){
  showExit();
  if(!canvas.hasPointerCapture(ev.pointerId))return;
  const rect=canvas.getBoundingClientRect();
  dragging=Score.clamp(1-(ev.clientY-rect.top)/rect.height);
}
on('screen','pointerdown',ev=>{if(ev.target===canvas){canvas.setPointerCapture(ev.pointerId);move(ev);}});
on('screen','pointermove',move);
for(const event of ['pointerup','pointercancel','lostpointercapture'])on('screen',event,()=>dragging=0);
window.addEventListener('blur',()=>{held=false;dragging=0;});
window.addEventListener('keydown',ev=>{
  if(ev.altKey||ev.metaKey||ev.ctrlKey||ev.repeat)return;
  const key=ev.code;
  if(key==='KeyB'){ev.preventDefault();blackout();return;}
  if($('help').open||ev.target.tagName==='SELECT')return;
  if(/^Digit[1-6]$/.test(key))choose(Number(key.slice(-1))-1);
  else if(key==='KeyX')held=true;
  else if(key==='KeyG')go();
  else if(key==='Space')toggle();
  else if(key==='KeyF'||(key==='Escape'&&!document.fullscreenElement&&!$('leave').hidden))stage();
  else return;
  ev.preventDefault();
});
window.addEventListener('keyup',ev=>{if(ev.code==='KeyX')held=false;});
updateRanges();translate();draw();requestAnimationFrame(frame);
})();
