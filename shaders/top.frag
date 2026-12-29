// Fragment wrapper for TouchDesigner. Generate the combined DAT using build.py.
uniform vec4 uLive;
out vec4 fragColor;
void main() {
    vec3 rgb = loom(vUV.st, uLive, vec3(.77,.99,.26));
    fragColor = TDOutputSwizzle(vec4(rgb, 1.));
}
