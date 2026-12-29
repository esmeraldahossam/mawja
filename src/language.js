const words={
  en:{
    title:'Live visuals',guide:'Quick guide',stage:'Stage',exit:'Exit stage',sound:'Audio input',load:'Load audio',clear:'Clear',quiet:'Silent clock',controls:'Controls',reset:'Reset',gain:'Bass sensitivity',speed:'Motion speed',hand:'Pressure',accent:'Accent',restore:'Restore shader',image:'Use my artwork',go:'Start set',auto:'Auto cues',black:'Blackout',reveal:'Reveal',bank:'Cue bank',hint:'Choose a cue to take manual control',local:'Local session · Your media stays on this device',
    names:['Fold','Pressure','Orbit','Fracture','Iris','Drift'],tones:['Lime','Ice','Ember','Lilac','Pearl'],
    cue:'Cue',live:'Playing',idle:'Preview',hold:'Paused',pause:'Pause',resume:'Play',wait:'Decoding…',audioError:'Could not read that audio. Try a WAV or MP3 file.',imageError:'Could not open that image. Try a PNG or JPEG.',audioEnd:'Audio finished',tooBig:'Choose an audio file under 100 MB.',fallback:'Using Canvas mode. The wire studies will look different.',still:'Save a PNG of the output',quality:'Output size',position:'Seconds',close:'Close',timeout:'End of set',trim:'First 60 s',loaded:'Ready',error:'Playback failed. Try pressing Start set again.',
    help:[
      ['Rehearse','Press G to restart a 60-second set with automatic cues. Space pauses or resumes the transport. Before the first run the preview moves freely. Drag the timeline to seek.'],
      ['Perform','Keys 1–6 select a look and switch to manual. Turn Auto cues back on to follow the clock. Hold X or drag up on the image for extra pressure. B cuts the picture only. Press B again or choose a cue to reveal it. At 60 seconds playback stops on black.'],
      ['Bring your own material','Load audio from your device and press G. Short files leave a silent tail. Bass sensitivity affects the picture only. Use my artwork replaces the selected cue with a centered 16∶9 crop. PNG saves just the output. Reloading clears media.'],
      ['Project','Stage hides all controls. Use F or Esc to exit, or move the pointer and choose Exit stage. For slower devices, change the output size at the bottom.'],
      ['Make it yours','Try cue 2 with speed at 0, then move Pressure. In the source, open shaders/loom.glsl and change the wave frequency from 3.55 to 7.1. Rebuild and compare.']
    ]
  },
  ar:{
    title:'مرئيات حيّة',guide:'دليل سريع',stage:'عرض',exit:'خروج من العرض',sound:'مصدر الصوت',load:'اختر ملفًا صوتيًا',clear:'إزالة',quiet:'توقيت صامت',controls:'أدوات التحكم',reset:'إعادة الضبط',gain:'حساسية الترددات المنخفضة',speed:'سرعة الحركة',hand:'الضغط',accent:'اللون',restore:'استعادة المؤثر',image:'استخدم صورتك',go:'ابدأ العرض',auto:'تبديل تلقائي',black:'إظلام',reveal:'إظهار',bank:'المشاهد',hint:'اختر مشهدًا للتبديل إلى التحكم اليدوي',local:'جلسة محلية · ملفاتك تبقى على جهازك',
    names:['طيّة','ضغط','مدار','تصدّع','قزحية','انسياب'],tones:['ليموني','جليدي','مرجاني','بنفسجي','لؤلؤي'],
    cue:'مشهد',live:'يعمل',idle:'معاينة',hold:'متوقف مؤقتًا',pause:'إيقاف مؤقت',resume:'تشغيل',wait:'جارٍ قراءة الملف…',audioError:'تعذّر تشغيل الملف. جرّب ملف WAV أو MP3.',imageError:'تعذّر فتح الصورة. جرّب PNG أو JPEG.',audioEnd:'انتهى الصوت',tooBig:'اختر ملفًا صوتيًا أصغر من ١٠٠ ميجابايت.',fallback:'وضع الرسم البديل نشط. ستختلف أشكال الخطوط.',still:'حفظ صورة PNG للعرض',quality:'أبعاد العرض',position:'الثواني',close:'إغلاق',timeout:'انتهى العرض',trim:'أول ٦٠ ثانية',loaded:'جاهز',error:'تعذّر التشغيل. اضغط على ابدأ العرض مرة أخرى.',
    help:[
      ['التدريب','اضغط G لبدء عرض مدته دقيقة ينتقل تلقائيًا بين المشاهد. استخدم زر المسافة للإيقاف المؤقت أو المتابعة. تتحرك المعاينة قبل بدء العرض. اسحب مؤشر الوقت للانتقال إلى أي لحظة.'],
      ['الأداء الحي','اختر مشهدًا بالأرقام من 1 إلى 6 للتحكم اليدوي. فعّل التبديل التلقائي للعودة إلى توقيت العرض. اضغط باستمرار على X أو اسحب لأعلى فوق الصورة لزيادة الضغط. يقطع B الصورة فقط. اضغط عليه مرة أخرى أو اختر مشهدًا لإظهارها. ينتهي العرض بالسواد عند الثانية ٦٠.'],
      ['استخدم أعمالك','اختر ملفًا صوتيًا من جهازك واضغط G. يستمر العرض بصمت إذا كان الملف قصيرًا. حساسية الترددات المنخفضة تؤثر في الصورة فقط. يستبدل زر «استخدم صورتك» المشهد المحدد بصورة مقصوصة من المنتصف بنسبة ١٦ إلى ٩. احفظ لقطة بزر PNG. تُمسح الملفات عند إعادة تحميل الصفحة.'],
      ['شاشة العرض','اضغط «عرض» لإخفاء الأدوات. للخروج اضغط F أو Esc، أو حرّك المؤشر واختر «خروج من العرض». يمكنك خفض الدقة من أسفل الصفحة.'],
      ['جرّب بنفسك','اختر المشهد الثاني واضبط سرعة الحركة على صفر ثم غيّر الضغط. افتح ملف shaders/loom.glsl وغيّر تردد الموجة من 3.55 إلى 7.1. أعد بناء الملف وقارن النتيجة.']
    ]
  }
};
