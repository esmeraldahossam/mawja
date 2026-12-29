uniform vec4 uLive;
uniform vec3 ink;
uniform sampler2D picture;
uniform bool usePicture;
in vec2 vUV;
out vec4 color;
void main() {
    vec3 rgb;
    if (uLive.y >= 5.5) rgb = vec3(0.);
    else if (usePicture) {
        vec4 shot=texture(picture,artworkUV(vUV,uLive));
        rgb=shot.rgb*shot.a;
    } else rgb=loom(vUV,uLive,ink);
    color=vec4(rgb,1.);
}
