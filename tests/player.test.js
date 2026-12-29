// Exercise the built player with a simulated clock, canvas and Web Audio graph.
// These tests do not assert browser compatibility or visual quality.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const html = fs.readFileSync(path.resolve(__dirname,'../Mawja.html'),'utf8');

class Element {
  constructor(id, tag='div'){
    this.id=id; this.tagName=tag.toUpperCase(); this.dataset={};
    this.style={setProperty(){}}; this.events={}; this.children=[]; this.sub={};
    this.min=0; this.max=1; this.value=0;
    this.classList={toggle(){}, add(){}, remove(){}, contains(){return false;}};
  }
  setAttribute(k,v){this[k]=v;}
  append(...children){this.children.push(...children);}
  replaceChildren(...children){this.children=children;}
  querySelector(q){return this.sub[q]??=new Element(q);}
  addEventListener(k,fn){this.events[k]=fn;}
  click(){(this.events.click||this.onclick)({target:this});}
  cloneNode(){return new Element('out');}
  replaceWith(el){Object.assign(this,el);}
  getContext(type){
    if(type==='webgl2')return null;
    return {setTransform(){}, fillRect(){}, translate(){}, scale(){}, beginPath(){},
      moveTo(){}, lineTo(){}, stroke(){}};
  }
}

function setup(){
  let now=0,next,sounding=0;
  const starts=[], nodes={}, win=new Element('win'), document=new Element('doc');
  for(const m of html.matchAll(/<(\w+)[^<>]*\sid="([^"]+)"[^>]*>/g)){
    const el=nodes[m[2]]=new Element(m[2],m[1]);
    for(const attr of ['min','max','value','width','height']){
      const value=m[0].match(new RegExp(attr+'="([.0-9]+)"'));
      if(value)el[attr]=+value[1];
    }
  }
  document.documentElement=new Element('html');
  document.createElement=k=>new Element(null,k);
  document.getElementById=k=>{assert.ok(nodes[k], k+' missing from player');return nodes[k];};
  document.querySelectorAll=()=>[];
  class AudioContext {
    get currentTime(){return now/1000;}
    get state(){return 'running';}
    createAnalyser(){return {getFloatTimeDomainData:buf=>buf.fill(.2)};}
    createBiquadFilter(){return {frequency:{},connect(){}};}
    decodeAudioData(){return Promise.resolve({duration:5});}
    createBufferSource(){
      return {connect(){},disconnect(){},start(_,at,duration){starts.push([at,duration]);sounding++;},stop(){sounding--;}};
    }
  }
  const sandbox={document,window:win,AudioContext,console:{warn(){}},performance:{now:()=>now},
    matchMedia:()=>({matches:false}),requestAnimationFrame:fn=>next=fn,setTimeout(){},clearTimeout(){}};
  vm.runInNewContext(html.split('<script>')[1].split('</script>')[0],sandbox);
  return {nodes,document,starts,sounding:()=>sounding,tick:t=>{now=t;next(t);},
    key:code=>win.events.keydown({code,target:document,preventDefault(){}})};
}

test('Built player connects cue keys, blackout, language and pause to the clock',()=>{
  const {nodes,document,key,tick}=setup();
  const scene=()=>nodes.now.textContent;
  assert.match(scene(),/Fold/);
  assert.equal(nodes.bank.children.length,6);
  nodes.go.click();tick(7500);assert.match(scene(),/Pressure/);
  key('KeyB');tick(16000);assert.equal(scene(),'Blackout');
  key('Digit4');tick(40000);assert.match(scene(),/Fracture/);
  nodes.auto.click();assert.match(scene(),/Iris/);
  nodes.pause.click();tick(51000);assert.equal(nodes.clock.textContent,'00:40.0');
  key('Space');tick(64000);assert.match(scene(),/Drift/);
  tick(71500);assert.equal(scene(),'Blackout');assert.equal(nodes.clock.textContent,'01:00.0');
  key('KeyG');nodes.lang.click();
  assert.equal(document.documentElement.dir,'rtl');assert.match(scene(),/طي/);
});

test('Simulated audio input, seek, silence and unload use a single playback source',async()=>{
  const {nodes,starts,sounding,key,tick}=setup();
  nodes.audioFile.files=[{name:'test.wav',size:1900,arrayBuffer:()=>Promise.resolve(new ArrayBuffer(1))}];
  nodes.audioFile.events.change({target:nodes.audioFile});
  await new Promise(fn=>setImmediate(fn));
  key('KeyG');tick(150);tick(500);
  assert.equal(nodes.fileText.textContent,'test.wav');
  assert.equal(sounding(),1);assert.ok(parseFloat(nodes.rms.textContent)>80);
  key('Space');assert.equal(sounding(),0);key('Space');assert.equal(sounding(),1);
  assert.equal(starts[1][0],.5);
  nodes.scrub.value=3.5;nodes.scrub.events.input();
  assert.equal(starts.at(-1)[1],1.5);assert.equal(sounding(),1);
  tick(5500);assert.equal(nodes.audioStatus.textContent,'Audio finished');
  nodes.eject.click();assert.equal(sounding(),0);
});
