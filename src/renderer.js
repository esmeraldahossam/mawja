// A fullscreen triangle fills the output without a vertex buffer.
function renderer(canvas, source) {
  const gl = canvas.getContext('webgl2',{alpha:false,antialias:false,failIfMajorPerformanceCaveat:true,preserveDrawingBuffer:true});
  if(!gl) throw Error('WebGL 2 unavailable');
  function compile(type,text) {
    const shader=gl.createShader(type);
    gl.shaderSource(shader,'#version 300 es\nprecision highp float;\nprecision highp int;\n'+text);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    return shader;
  }
  const program=gl.createProgram();
  gl.attachShader(program,compile(gl.VERTEX_SHADER,`
    out vec2 vUV;
    void main() {
      vUV=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
      gl_Position=vec4(2.*vUV-1.,0.,1.);
    }`));
  gl.attachShader(program,compile(gl.FRAGMENT_SHADER,source));
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const loc=name=>gl.getUniformLocation(program,name);
  const live=loc('uLive'), ink=loc('ink'), use=loc('usePicture');
  const texture=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  let previous;
  return function draw(cue, t, e, h, rgb, picture) {
    gl.viewport(0,0,canvas.width,canvas.height);
    if(cue===6){gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);return;}
    if(picture && picture!==previous){
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,picture);
      previous=picture;
    }
    gl.uniform1i(use,picture?1:0);
    gl.uniform4f(live,t,cue,e,h);
    gl.uniform3fv(ink,rgb);
    gl.drawArrays(gl.TRIANGLES,0,3);
  };
}

// Independent wire studies for computers without WebGL 2.
function wireRenderer(canvas) {
  const ctx=canvas.getContext('2d',{alpha:false});
  return function draw(cue, time, e, h, rgb, picture) {
    const w=canvas.width, height=canvas.height;
    ctx.setTransform(1,0,0,1,0,0);
    ctx.globalCompositeOperation='source-over';
    ctx.fillStyle='#000';ctx.fillRect(0,0,w,height);
    if(cue===6)return;
    const t=time*.57,scale=1+.06*e+.09*h;
    ctx.translate(w/2,height/2);ctx.scale(scale,scale);
    if(picture){ctx.drawImage(picture,-w/2,-height/2,w,height);return;}
    ctx.scale(height/2,height/2);
    ctx.globalCompositeOperation='lighter';
    const {cos,sin,PI}=Math;
    for(let i=0;i<80;i++){
      const u=i/80,j=u-.5;
      ctx.strokeStyle=i%7<3?'rgba('+rgb.map(v=>v*255|0).join(',')+',.53)':'rgba(218,231,234,.44)';
      ctx.lineWidth=.0025+.0015*e;
      ctx.beginPath();
      for(let m=0;m<=240;m++){
        let v=m/240,a=v*PI*2,x,y,r;
        if(cue===0){
          r=.53+.16*sin(3*a+t-u*4)+.13*cos(2*a-t)+.35*j;
          x=r*cos(a)*1.27;y=r*sin(a);
        }else if(cue===1){
          x=(v-.5)*3.5;y=(sin(3*x+t-u*3)*.58+.23*cos(x*6+5*u-t)+j*.91)*Math.exp(-1.27*x*x);
        }else if(cue===2){
          x=(.5+.2*j)*cos(a)+.38*sin(t+u*3.5);y=(.5+.2*j)*sin(a)+.31*cos(t+u*3.);
        }else if(cue===3){
          r=(.49+.42*j+.07*cos(a*3+t+6*u))/(Math.abs(cos(a))+Math.abs(sin(a)));
          y=r*sin(a)*1.28;x=r*cos(a)*1.48+(.09+.12*h)*sin(Math.floor(y*24)+t);
        }else if(cue===4){
          r=.27+.47*u+.08*sin(9*a+t)+.06*cos(55*a-t*u);x=r*cos(a);y=r*sin(a);
        }else{
          x=Math.sqrt(1-4*j*j)*.78*(2*v-1);y=j*1.38+.2*sin(3*x+5*j+t)*sin(v*PI);
        }
        if(m===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.stroke();
    }
  };
}
if(typeof module!=='undefined') module.exports={renderer,wireRenderer};
