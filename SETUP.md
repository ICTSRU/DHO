# خطوات التشغيل — v1.2

1. **أنشئ مشروع Apps Script** مستقل من https://script.new (أو افتح المشروع الذي أُنشئ في المجلد الرئيسي إن وُجد).
2. انسخ ملفات `apps-script/` كما هي (Code.gs، و HTML بالأسماء نفسها: Index · App · Common · Styles · Sign · Denied)، وفعّل عرض `appsscript.json` من إعدادات المشروع والصق محتواه.
3. من المحرر شغّل الدالة **`setup`** مرة واحدة ووافق على الصلاحيات — تنشئ الأوراق والقوائم والإعدادات وتضيفك كـ Admin.
4. **Deploy → New deployment → Web app**: Execute as = *Me*، Who has access = *Anyone within Sulaiman Al Rajhi University*. انسخ رابط `/exec`.
5. رابط `/exec` مثبت في `index.html` (المتغير `WEB_APP_URL`) — حدّثه فقط إذا أنشأت نشراً جديداً بدلاً من تحديث النشر الحالي، ثم وارفع المستودع إلى GitHub (ICTSRU) مع شعارات `assets/logos/` (logo-sru.png · logo-ictd.png · logo-itoc.png).
6. للنشر التلقائي: أضف الأسرار `CLASPRC_JSON` · `SCRIPT_ID` · `DEPLOYMENT_ID` في المستودع (كما في SOP/POFlow).
7. من صفحة **الإدارة**: أضف فريق تقنية المعلومات (Editor)، والصق قائمة الإدارات من `sru-departments.json`.

## ملاحظات
- الإرسال من `itoc@sr.edu.sa` يتطلب أن يكون العنوان مضافاً كـ «Send mail as» في حساب المالك، وإلا يُرسل من حساب المالك تلقائياً.
- روابط الشعارات في `CONFIG.LOGOS` داخل `Code.gs` تشير إلى `ictsru.github.io/brand/assets/logos/` — عدّلها إن كان المسار مختلفاً (تُضمَّن الشعارات في PDF تلقائياً).
- كل تعديل لاحق: ارفع رقم `APP_VERSION` في `Code.gs` وحدّث `CHANGELOG.md` واسم المجلد `vX.Y`.
