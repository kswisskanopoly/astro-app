// EDITABLE DATA - owner review required. These are original personal supplications, not Quran or Hadith quotations.
import {MANAZIL_28} from "./signs.mjs";
const NAMES=["الرحمن","الرحيم","الملك","القدوس","السلام","المؤمن","المهيمن","العزيز","الجبار","المتكبر","الخالق","البارئ","المصور","الغفار","القهار","الوهاب","الرزاق","الفتاح","العليم","السميع","البصير","الحكيم","اللطيف","الخبير","الحفيظ","الكريم","المجيب","الودود"];
const REQUESTS=[
"احفظني من الشرور، وارزقني رزقاً طيباً واسعاً، وألبسني ثوب العافية، ووفقني لما تحب وترضى.",
"يسّر لي أبواب الخير، وبارك لي في رزقي ووقتي، واحفظ أهلي، واهدني إلى الصواب.",
"اغفر لي تقصيري، وأصلح شأني، وارزقني العافية والسكينة، واصرف عني السوء.",
"اجعل عملي نافعاً، ورزقي حلالاً، وقلبي مطمئناً، وخطواتي مباركة."
];
export const DUA=MANAZIL_28.map((manzila,i)=>({number:i+1,manzila,namesOfAllah:[NAMES[i],NAMES[(i+7)%NAMES.length],NAMES[(i+14)%NAMES.length]],dua:`بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nيا ${NAMES[i]}، يا ${NAMES[(i+7)%NAMES.length]}، يا ${NAMES[(i+14)%NAMES.length]}؛ يا ${NAMES[i]}، يا ${NAMES[(i+7)%NAMES.length]}، يا ${NAMES[(i+14)%NAMES.length]}؛ يا ${NAMES[i]}، يا ${NAMES[(i+7)%NAMES.length]}، يا ${NAMES[(i+14)%NAMES.length]}؛\n${REQUESTS[i%REQUESTS.length]} آمين يا رب العالمين.`}));