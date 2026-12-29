// Mawja · procedural stage studies. The same functions run in WebGL 2 and GLSL TOP.
// uLive = seconds, zero-based cue, bass response, manual pressure. Cue 6 is black.
const float TAU = 6.28318530718;
float grain(vec2 p) {
    vec3 q = fract(p.xyx * vec3(.1031, .103, .0973));
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
}
mat2 spin(float a) {
    float c = cos(a), s = sin(a);
    return mat2(c,s,-s,c);
}
float stroke(float d,float w) {
    float q = d/w;
    return 1.0 / (1.0 + q*q);
}
// Use a single unlit 16:9 image in place of the generative layer.
vec2 artworkUV(vec2 uv, vec4 live) {
    float row = floor(uv.y*42.);
    float slip = (grain(vec2(row, floor(live.x*7.)))-.5) * live.w * .12;
    return (uv-.5)/(1.+.06*live.z+.1*live.w)+.5+vec2(slip,0.);
}
vec3 loom(vec2 uv, vec4 live, vec3 ink) {
    int cue = int(floor(live.y+.5));
    if (cue < 0 || cue > 5) return vec3(0.);
    vec2 p = (uv-.5)*vec2(3.55555556,2.);
    float t=live.x*.57, e=clamp(live.z,0.,1.), h=clamp(live.w,0.,1.);
    p /= 1.+.06*e+.08*h;
    vec3 pearl=vec3(.88,.923,.94);
    float noise=grain(floor(uv*vec2(1600.,900.)));
    float aa=clamp(fwidth(p.y)*.46,.0011,.006);
    vec3 light=vec3(0.);
    vec2 q=p;
    if(cue==0) q=spin(-.32+.18*sin(t*.7))*p*vec2(.86,1.12);
    if(cue==1) q=spin(-.12+.10*sin(t*.5))*p;
    if(cue==2) q=spin(.18*sin(t))*p;
    if(cue==3){
        float row=floor((p.y+.03*sin(t))*23.);
        q.x+=(grain(vec2(9.,row))-.5)*(.28+e*.42+h*.5)*sin(row*.37+t);
        q=spin(-.6+.23*sin(t*.57))*q;
    }
    if(cue==4) q*=1.09;
    float a=atan(q.y,q.x+.000001), r=length(q);
    float s1=sin(3.*a+t), c1=cos(2.*a-t*.7);
    // Each contour is one section of a folded surface.
    if(cue<=3 || cue==5){
        for(int i=0;i<56;i++){
            float u=(float(i)+.5)/56., j=u-.5;
            float d, f, intensity, mask=1.;
            if(cue==0){
                float twist=sin(2.*a+3.4*u+t*.73);
                float radius=.584 + .115*c1 + .092*s1 + j*(.36+.19*twist)
                    + (.144+.07*e)*sin(3.*a-4.8*u-t*.79) + .04*sin(5.*a+u*4.+t);
                d=r-radius;
                intensity=.16+.84*pow(.5+.5*sin(3.*a-u*4.1-t*.78+1.9),3.);
                f=smoothstep(.48,.96,cos(2.*a-3.5*u+t*.6))*.91;
                mask=.89+.11*sin(a*84.+j*85.);
            } else if(cue==1){
                float x=q.x;
                float env=exp(-1.4*x*x);
                float wave=.58*sin(3.55*x-3.*u+t)+.28*cos(6.6*x+u*5.-t)
                    +.115*sin(11.*x+u*4.-t*.45);
                d=q.y-(wave*(.83+.28*e+h*.28)+j*.82)*env-.14*j;
                intensity=(.18+.74*pow(.5+.5*cos(x*6.+u*5.-t),3.))*exp(-.82*x*x);
                f=smoothstep(.25,.88,sin(3.*x+u*5.-t));
            } else if(cue==2){
                vec2 arc=q-vec2(.35*sin(t*.66+u*3.5),.25*cos(t*.7+u*3.));
                float local=length(arc), angle=atan(arc.y,arc.x+.00001);
                d=local-(.56+.24*j+.04*cos(u*5.+angle+t));
                mask=smoothstep(.26,.29,r)*(.58+.42*cos(angle*2.+u*3.-t));
                intensity=.46+.39*sin(2.*angle+j*5.+t);
                f=smoothstep(.3,.93,sin(angle+u*6.+t));
            } else if(cue==3){
                vec2 box=abs(q);
                float outer=max(box.x,box.y)+.07*min(box.x,box.y);
                d=outer-(.48+.55*j+.08*sin(7.*j+t+2.*a));
                f=step(.4,sin(a*3.+6.*u+t));
                mask=smoothstep(-.85,.12,cos(a*3.+9.*u+t));
                intensity=.19+.52*pow(.5+.5*cos(a*4.+3.*u-t),2.);
            } else {
                float z=2.*j;
                float x=q.x-.05*cos(t);
                float extent=sqrt(max(0.,1.-z*z))*.74;
                float k=x/extent;
                d=q.y-(z*.69+.18*sin(3.*x+2.5*z+t)*sqrt(max(0.,1.-k*k))+.05*x);
                mask=1.-smoothstep(.96,1.,abs(k));
                intensity=.12+.72*pow(.5+.5*cos(x*4.+z*2.-t),2.);
                f=smoothstep(.25,1.,z-.35*x);
            }
            float rim = i==0 || i==55 || i==27 ? 1. : 0.;
            float filament=stroke(d,aa*(.72+.52*rim))*(.9+rim*.52);
            float bloom=stroke(d,.019)*.049;
            float fleck=step(.95,noise)*stroke(d,.003)*.44;
            light+=mix(pearl,ink,f)*(filament+bloom+fleck)*mask*(intensity+.1*rim);
        }
    }
    if(cue==2){
        light+=ink*(.86*stroke(r-.272,aa)+.08*stroke(r-.275,.023));
    }
    if(cue==4){
        float k=a+.15*sin(r*5.-t)+.1*r*sin(a*5.+t);
        float ray=floor((k+3.14159265)*111.40846);
        float edge=.56+.23*grain(vec2(ray,2.))+.136*cos(6.*a-t)+.06*sin(31.*a+t);
        float pupil=.17+.05*sin(a*3.+t)+.08*h;
        float spokes=pow(abs(cos(k*350.)),7.)+.1;
        float body=smoothstep(pupil,pupil+.12,r)*(1.-smoothstep(edge-.28,edge,r));
        float w=.34+.66*grain(vec2(ray,6.));
        light+=mix(ink,pearl,smoothstep(.24,.6,r))*w*body*(spokes+.2*noise)*1.9;
        light+=ink*stroke(r-pupil,.004)*.84 + pearl*stroke(r-edge,.003)*.6;
        light+=ink*stroke(r-pupil-.026,.021)*.23;
    }
    // A light dusting of stationary grain, no random full-frame flashes.
    float falloff=exp(-1.45*dot(p,p));
    light+=vec3(.036,.046,.047)*falloff+.011*noise;
    light*=(.98+.32*e+.38*h)*(.82+.35*noise);
    return 1.-exp(-light*1.48);
}

// Fragment wrapper for TouchDesigner. Generate the combined DAT using build.py.
uniform vec4 uLive;
out vec4 fragColor;
void main() {
    vec3 rgb = loom(vUV.st, uLive, vec3(.77,.99,.26));
    fragColor = TDOutputSwizzle(vec4(rgb, 1.));
}
