# خطوات التشغيل — v2.2

1. **أنشئ مشروع Apps Script** مستقل من https://script.new (أو افتح المشروع الذي أُنشئ في المجلد الرئيسي إن وُجد).
2. انسخ ملفات `apps-script/` كما هي (Code.gs، و HTML بالأسماء نفسها: Index · App · Common · Styles · Sign · Denied)، وفعّل عرض `appsscript.json` من إعدادات المشروع والصق محتواه.
3. من المحرر شغّل الدالة **`setup`** مرة واحدة ووافق على الصلاحيات — تنشئ الأوراق والقوائم والإعدادات وتضيفك كـ Admin. بعد ذلك تُشغَّل تلقائياً عند أول دخول بعد كل إصدار جديد.
4. **Deploy → New deployment → Web app**: Execute as = *Me*، Who has access = *Anyone within Sulaiman Al Rajhi University*. انسخ رابط `/exec`.
5. رابط `/exec` مثبت في `index.html` (المتغير `WEB_APP_URL`) — حدّثه فقط إذا أنشأت نشراً جديداً بدلاً من تحديث النشر الحالي، ثم وارفع المستودع إلى GitHub (ICTSRU) مع شعارات `assets/logos/` (logo-sru.png · logo-ictd.png · logo-itoc.png).
6. **النشر التلقائي (مفعّل):** الأسرار `CLASPRC_JSON` · `SCRIPT_ID` · `DEPLOYMENT_ID` مضافة في ICTSRU/DHO. أي تعديل يُدفع إلى `main` يرفع رقم الإصدار، ويحدّث CHANGELOG، وينشر Apps Script على الرابط نفسه، وينشئ GitHub Release بالحزمة. راقب التشغيل من تبويب **Actions**.
7. من صفحة **الإدارة**: أضف فريق تقنية المعلومات (Editor)، والصق قائمة الإدارات من `sru-departments.json`.

## ملاحظات
- الإرسال من `itoc@sr.edu.sa` يتطلب أن يكون العنوان مضافاً كـ «Send mail as» في حساب المالك، وإلا يُرسل من حساب المالك تلقائياً.
- روابط الشعارات في `CONFIG.LOGOS` داخل `Code.gs` تشير إلى `ictsru.github.io/brand/assets/logos/` — عدّلها إن كان المسار مختلفاً (تُضمَّن الشعارات في PDF تلقائياً).
- لا حاجة لرفع رقم الإصدار يدوياً: اكتب رسالة commit واضحة (تصبح بند CHANGELOG) وسيتولى سير العمل الباقي. لرفعه محلياً: `python scripts/release.py bump`.

## دليل الاتصال (Google Contacts)
- البحث بالرقم الداخلي يقرأ مباشرة من **Google Contacts**: دليل الجامعة (Directory) + جهات اتصال حساب المالك، باستثناء «جهات الاتصال الأخرى»، عبر خدمة People API المتقدمة.
- تُطبَّق ورقة **Overrides** في «SRU Contact Directory — Backend» فوقها (الاسم العربي، التحويلة، الإخفاء…)، ويُستخدم الملف نفسه كبديل احتياطي إن تعذّر الوصول إلى Google Contacts.
- **مرة واحدة بعد هذا الإصدار:** افتح مشروع Apps Script ← اختر الدالة `authorizeContacts` ← تشغيل ← وافق على صلاحيتي Contacts و Directory.
