// Independent GLSL TOP. Attach an image or movie to input zero.
// uLive = seconds, cue (6 cuts to black), energy, pressure.
uniform vec4 uLive;
out vec4 fragColor;
float rowOffset(float row) {
    vec3 p = fract(vec3(row,floor(7.*uLive.x),row) * vec3(.1031,.103,.0973));
    p += dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z)-.5;
}
void main() {
    vec3 rgb = vec3(0.);
    if(uLive.y < 5.5) {
        float h = clamp(uLive.w,0.,1.);
        float e = clamp(uLive.z,0.,1.);
        vec2 uv = (vUV.st-.5)/(1.+.06*e+.1*h)+.5;
        uv.x += rowOffset(floor(vUV.t*42.))*.12*h;
        float spread = .008*e*h;
        rgb.r = texture(sTD2DInputs[0],clamp(uv+vec2(spread,0.),0.,1.)).r;
        rgb.g = texture(sTD2DInputs[0],clamp(uv,0.,1.)).g;
        rgb.b = texture(sTD2DInputs[0],clamp(uv-vec2(spread,0.),0.,1.)).b;
    }
    fragColor = TDOutputSwizzle(vec4(rgb,1.));
}
