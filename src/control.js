// A small state machine shared by browser controls, keyboard and automated tests.
const Score = (() => {
  const starts = [0, 7.5, 15, 22.5, 37.5, 52.5, 60];
  const length = starts[6], black = 6;
  const clamp = (v, a=0, b=1) => Math.min(b, Math.max(a,v));
  function at(t) { return starts.filter(s => s<=clamp(t,0,length)).length-1; }
  function level(previous, rms, gain, dt) {
    const target = clamp((rms-.003)*gain*5);
    return previous+(target-previous)*(1-Math.exp(-dt/(target>previous ? .032:.18)));
  }
  function create() {
    return {position:0, cue:0, automatic:true, running:false, blackout:false};
  }
  function seek(s,t) {
    s.position=clamp(t,0,length);
    if(s.position===length){s.running=false;s.blackout=true;}
    if(s.automatic && s.position<length) s.cue=at(s.position);
  }
  function take(s,cue) {
    if(cue===black){s.blackout=true;return;}
    if(!Number.isInteger(cue) || cue<0 || cue>5) return;
    s.automatic=false; s.cue=cue; s.blackout=false;
  }
  function start(s) {
    if(s.position===length) seek(s,0);
    s.running=true;
  }
  function go(s) {Object.assign(s,create(),{running:true});}
  return {starts,length,black,at,level,create,seek,take,start,go,clamp};
})();
if(typeof module!=='undefined') module.exports=Score;
