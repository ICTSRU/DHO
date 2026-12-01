# منصة استلام وتسليم الأجهزة — ICTD Device Handover Platform · v2.7

محاضر تسليم وإرجاع العُهد التقنية بتوقيع إلكتروني — جامعة سليمان الراجحي · تقنية المعلومات · ITOC.

## المكونات
| الجزء | الموقع |
|---|---|
| الواجهة (Apps Script HtmlService) | `apps-script/Index.html` · `App.html` · `Common.html` · `Styles.html` · `Sign.html` · `Denied.html` |
| الخلفية | `apps-script/Code.gs` |
| صفحة الدخول (GitHub Pages) | `index.html` |
| النشر التلقائي | `.github/workflows/deploy.yml` |

## الموارد في Google Drive
- ملف البيانات: [ICTD Device Handover Register](https://docs.google.com/spreadsheets/d/1VZ4I-0__Fus-bf4Vu5DZoSknnGGvdWM7R9OlEKdDrCk/edit)
- المجلد الرئيسي: [ICTD Device Handover](https://drive.google.com/drive/folders/1yUDID_nPBIhXeqxQe7A43hkYKMiHTXMy)
- مجلد المعاملات: [Transactions](https://drive.google.com/drive/folders/1uyA8z8eSuVl7KYCQl-HKh-J8mZLnF7_R) — مجلد فرعي لكل معاملة (`DH-2026-0001 — الاسم`) يحتوي: صور التواقيع، `DH-….json`، `DH-…_محضر_تسليم.pdf`، `DH-…_محضر_إرجاع.pdf`.

## دورة المعاملة
`بانتظار توقيع التسليم` → `مُسلَّم (عهدة نشطة)` → `بانتظار توقيع الإرجاع` → `مُعاد (أُخليت العهدة)` — أو `ملغاة` (للمسؤول).

## الصلاحيات
- **Admin**: كل شيء + المستخدمون والإعدادات والقوائم والإلغاء.
- **Editor**: تسليم، إرجاع، توقيع حضوري، إعادة إرسال روابط.
- **Viewer**: السجل والتقارير.
- أي حساب جامعي يستطيع فتح **رابط التوقيع** المرسل إليه فقط.

انظر `SETUP.md` لخطوات التشغيل.

## الإصدار والنشر التلقائي
كل `push` إلى `main` ← رفع الإصدار تلقائياً (`scripts/release.py`) ← تحديث CHANGELOG من رسائل الـ commits ← `clasp push` + نشر على رابط `/exec` نفسه ← وسم `vX.Y` + GitHub Release بالحزمة `DeviceHandover_vX.Y.zip`. سير العمل: `.github/workflows/release.yml`.
