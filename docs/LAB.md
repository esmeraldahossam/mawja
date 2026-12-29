# Study 01 · Draw a pressure wave from scratch

Start with a blank Text DAT and a GLSL TOP in TouchDesigner. Keep your working Mawja component untouched. Set the GLSL TOP's Pixel Shader to the new DAT. Set the output to 1280 × 720. The exercise takes one line from still to interactive.

## 1 · Locate the center

Type this short shader by hand. Every pixel receives a normalized coordinate. The signed distance from the center line is negative below the line and positive above it. Taking the absolute value treats both sides equally.

```glsl
out vec4 fragColor;
void main() {
    vec2 p = (vUV.st - 0.5) * vec2(3.555556, 2.0);
    float d = abs(p.y);
    float line = 1.0 - smoothstep(0.002, 0.008, d);
    fragColor = TDOutputSwizzle(vec4(vec3(line), 1.0));
}
```

**Check** — A thin white line runs across the middle. Change 0.008 to 0.04. Which part of the edge becomes softer?

## 2 · Bend it

Replace the line defining d with these two lines.

```glsl
float wave = 0.28 * sin(p.x * 3.55);
float d = abs(p.y - wave);
```

**Check** — The center is still at the same point. Double 3.55. Count the crests before and after. Return to the value you prefer.

## 3 · Give the wave a hand control

Declare `uniform vec4 uLive;` above the first line of the shader. Add uLive on the Vectors page. Put `absTime.seconds` in X as an expression, leave Y and Z at 0, and try W from 0 to 1. Replace the wave calculation.

```glsl
float height = 0.12 + 0.32 * clamp(uLive.w, 0.0, 1.0);
float wave = height * sin(p.x * 3.55 - uLive.x);
```

**Check** — Changing pressure changes height. Changing time moves the crests. Sketch one desired motion on paper before changing the code again.

## 4 · Make a version only you would draw

Pick a change. Try a hand-drawn pulse from your own recording, a second curve that moves more slowly, or a gap shaped like a word. Save your Text DAT separately. For a browser experiment, find the `cue==1` branch of **shaders/loom.glsl**, change the wave frequency and run `python3 build.py`. Open the rebuilt player and select cue 2. Put a before and after frame side by side and write down what changed.

---

# الدرس الأول · ارسم موجة من الصفر

ابدأ بمشروع فارغ في TouchDesigner. ضع Text DAT وGLSL TOP. اختر ملف النص في خانة Pixel Shader واضبط الدقة على ١٢٨٠ × ٧٢٠. اكتب المقاطع السابقة بالترتيب حتى تلاحظ أثر كل تعديل.

1. **خط في المنتصف** — اكتب المقطع الأول. يقيس المتغير d بُعد كل نقطة عن المنتصف. غيّر 0.008 إلى 0.04 وراقب نعومة الحافة.
2. **اثنِ الخط** — استبدل تعريف d بالمقطع الثاني. ضاعف 3.55 ثم عُد إلى القيمة التي تفضّلها. عدّ القمم في كل مرة.
3. **حرّك الموجة** — أضف `uniform vec4 uLive;` قبل السطر الأول. اكتب uLive في صفحة Vectors. ضع `absTime.seconds` في X بوضع التعبير. اترك Y وZ عند الصفر وغيّر W بين الصفر والواحد. استبدل معادلة الموجة بالمقطع الثالث. الوقت يحرّك القمم والضغط يغيّر ارتفاعها.
4. **اصنع نسختك** — ارسم على الورق الحركة التي تريدها ثم أضف منحنى ثانيًا أو فجوة تشبه كلمة. احفظ نسختك. لمقارنة التغيير في المتصفح، عدّل التردد في فرع `cue==1` داخل ملف **shaders/loom.glsl**. نفّذ `python3 build.py` من مجلد المشروع، ثم افتح الملف الجديد واختر المشهد الثاني. احفظ صورة قبل التعديل وأخرى بعده.
