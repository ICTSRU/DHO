/**
 * منصة استلام وتسليم الأجهزة — ICTD Device Handover Platform
 * Sulaiman Al Rajhi University · ICTD · ITOC
 * Back end: Google Apps Script + Google Sheet + Google Drive (one folder per transaction)
 */
const APP_VERSION = '3.3';

const CONFIG = {
  APP_TITLE: 'منصة استلام وتسليم الأجهزة',
  APP_TITLE_EN: 'Device Handover Platform',
  SPREADSHEET_ID: '1VZ4I-0__Fus-bf4Vu5DZoSknnGGvdWM7R9OlEKdDrCk',
  ROOT_FOLDER_ID: '1yUDID_nPBIhXeqxQe7A43hkYKMiHTXMy',
  TXN_FOLDER_ID: '1uyA8z8eSuVl7KYCQl-HKh-J8mZLnF7_R',
  DOMAIN: 'sr.edu.sa',
  OWNER: 'm.elmahdy@sr.edu.sa',
  SENDER_ALIAS: 'itoc@sr.edu.sa',
  SENDER_NAME: 'ITOC — IT Operations Center',
  SUPPORT_EMAIL: 'itoc@sr.edu.sa',
  FORMS_HUB: 'https://ictsru.github.io/ITOC/#forms',
  TZ: 'Asia/Riyadh',
  // SRU Contact Directory backend (Directory + Overrides sheets) — source for the extension lookup
  CONTACTS_SHEET_ID: '1PvaYpkCe8JRPqo_sxsHGE66j0sFbUs2vzDEfhbLprjQ',
  // Logos inside the platform pages and PDFs are embedded (Logos.gs). These URLs are used only for e-mails and the favicon.
  FAVICON: 'https://raw.githubusercontent.com/ICTSRU/DHO/main/assets/logos/favicon-itoc.png',
  HELP_VIDEO_ID: '1-60-KaMkYFo2xEuzAaM3vGtdBh_ISoj0',   // Drive file (private) — streamed through the platform, no sharing needed
  LOGOS: {
    sru: 'https://raw.githubusercontent.com/ICTSRU/DHO/main/assets/logos/logo-sru.png',
    ictd: 'https://raw.githubusercontent.com/ICTSRU/DHO/main/assets/logos/logo-ictd.png',
    itoc: 'https://raw.githubusercontent.com/ICTSRU/DHO/main/assets/logos/logo-itoc.png'
  }
};

/** Official SRU department list — verbatim copy of sru-departments.json (assets/sru-departments.json). Do not retype names. */
const SRU_DEPARTMENTS = {
 "source": "القائمة المحدّثة المعتمدة من إدارة التحول الرقمي — أكتوبر 2026 (تحل محل نسخة التقرير السنوي 2024/2025)",
 "groups": [
  {
   "label": "مكتب رئيس الجامعة",
   "items": [
    "مكتب رئيس الجامعة",
    "وحدة التوعية الفكرية",
    "مركز القيم والسلوك المهني",
    "مكتب إدارة الاستراتيجية",
    "إدارة التميز المؤسسي",
    "إدارة الاتصال المؤسسي",
    "إدارة المسؤولية المجتمعية",
    "إدارة المراجعة الداخلية",
    "مكتب الحوكمة وإدارة المخاطر والالتزام",
    "إدارة الشؤون القانونية"
   ]
  },
  {
   "label": "الإدارة التنفيذية لتطوير الأعمال",
   "items": [
    "الإدارة التنفيذية لتطوير الأعمال",
    "إدارة التدريب والاستشارات",
    "مركز التدريب",
    "مركز الاستشارات",
    "إدارة الشراكات",
    "إدارة تطوير المنتجات والخدمات",
    "مركز الابتكار وريادة الأعمال"
   ]
  },
  {
   "label": "عمداء الكليات",
   "items": [
    "عمداء الكليات",
    "كلية الطب",
    "كلية التمريض",
    "كلية الأعمال",
    "كلية العلوم التطبيقية"
   ]
  },
  {
   "label": "نائب الرئيس للشؤون الأكاديمية",
   "items": [
    "نائب الرئيس للشؤون الأكاديمية",
    "النائب المساعد لتجربة الطالب",
    "مكتب القبول",
    "سند",
    "مكتب المنح والحلول المالية",
    "مكتب التسجيل والإرشاد الأكاديمي",
    "إدارة الحياة الجامعية",
    "مكتب رعاية الخريجين",
    "النائب المساعد للتميز الأكاديمي",
    "مركز التعليم والتعلم",
    "قسم المهارات والمعارف الأساسية",
    "مركز التقييم والقياس",
    "إدارة التجهيزات التعليمية",
    "مكتب الاعتماد الأكاديمي",
    "النائب المساعد للدراسات العليا والبحث العلمي",
    "مكتب الدراسات العليا",
    "مكتب البحث العلمي"
   ],
   "parents": {
    "سند": "مكتب القبول"
   }
  },
  {
   "label": "المجلس العلمي",
   "items": [
    "المجلس العلمي"
   ]
  },
  {
   "label": "المشرفة على القسم النسائي",
   "items": [
    "المشرفة على القسم النسائي",
    "شطر الطالبات"
   ]
  },
  {
   "label": "الإدارة التنفيذية للاتصالات وتقنية المعلومات",
   "items": [
    "الإدارة التنفيذية للاتصالات وتقنية المعلومات",
    "إدارة الأمن السيبراني",
    "إدارة التحول الرقمي",
    "إدارة تقنية المعلومات",
    "مكتب إدارة البيانات"
   ]
  },
  {
   "label": "الإدارة التنفيذية للخدمات المشتركة",
   "items": [
    "الإدارة التنفيذية للخدمات المشتركة",
    "إدارة الشؤون المالية",
    "إدارة رأس المال البشري",
    "إدارة المرافق",
    "الإدارة الهندسية",
    "إدارة المشتريات",
    "إدارة المستودعات"
   ]
  }
 ]
};
function departmentsFlat_() {
  const out = [];
  SRU_DEPARTMENTS.groups.forEach(function (g) { g.items.forEach(function (n) { if (out.indexOf(n) < 0) out.push(n); }); });
  return out;
}

const HEAD = {
  Transactions: ['TxnID', 'CreatedAt', 'CreatedBy', 'Status', 'RecipientName', 'RecipientEmployeeID', 'RecipientEmail',
    'RecipientMobile', 'RecipientDept', 'RecipientJobTitle', 'HandoverType', 'Purpose', 'HandoverDate', 'ExpectedReturnDate',
    'DevicesCount', 'DevicesSummary', 'HandoverNotes', 'DeliveredByName', 'DeliveredByEmail', 'HandoverCompletedAt',
    'HandoverPdfUrl', 'ReturnDate', 'ReturnedByName', 'ReturnedByEmail', 'ReceivedBackByName', 'ReceivedBackByEmail',
    'AccessoriesComplete', 'ReturnNotes', 'ReturnStartedBy', 'ReturnCompletedAt', 'ReturnPdfUrl', 'FolderId', 'FolderUrl',
    'JsonFileId', 'CancelledReason', 'UpdatedAt', 'AppVersion',
    'RequisitionNo', 'CostCenter', 'RequesterName', 'RequesterEmail', 'RequesterEmpID', 'RequesterIsRecipient',
    'ApprovalRequired', 'ApproverName', 'ApproverTitle', 'ApproverEmail', 'DeliveredByEmpID', 'FormRef', 'RecipientExtension', 'ApproversJson'],
  Devices: ['TxnID', 'LineNo', 'DeviceType', 'Brand', 'Model', 'SerialNumber', 'AssetTag', 'Accessories', 'ConditionOut',
    'ReturnCondition', 'ReturnNotes', 'ItemCode', 'Unit', 'QtyRequested', 'QtyIssued', 'Remarks'],
  Signatures: ['SigID', 'TxnID', 'Stage', 'Role', 'SignerName', 'SignerEmail', 'Status', 'Method', 'RequestedAt',
    'RequestedBy', 'SignedAt', 'SignedByAccount', 'FileId', 'Hash', 'Token'],
  Users: ['Email', 'Name', 'Role', 'Active', 'AddedAt', 'Permissions', 'Department', 'UpdatedAt', 'UpdatedBy'],
  AccessRequests: ['Timestamp', 'Email', 'Note', 'Status', 'Role', 'DecidedBy', 'DecidedAt'],
  Lists: ['DeviceTypes', 'Departments', 'Conditions', 'Units'],
  SavedSignatures: ['Email', 'Name', 'FileId', 'UpdatedAt'],
  Settings: ['Key', 'Value', 'Description'],
  AccessLog: ['Timestamp', 'Email', 'Date', 'Time', 'Action']
};

const FORM_REF = 'FORM#MSR-LG-WH-10-11';
const ROLE_AR = {
  REQUESTER: 'مقدم الطلب — Requester',
  APPROVER: 'المراجع / الاعتماد — Authorized Approval',
  DELIVERER: 'المُسلِّم — Issued By',
  RECIPIENT: 'المستلم — Received By',
  RETURNER: 'المُعيد (المستلم)',
  RECEIVER: 'المُستلِم عند الإرجاع (تقنية المعلومات)'
};
/** Role label incl. additional approvers (APPROVER_2, APPROVER_3…). */
function roleAr_(r) {
  if (ROLE_AR[r]) return ROLE_AR[r];
  const m = String(r || '').match(/^APPROVER_(\d+)$/);
  return m ? 'المراجع / الاعتماد (' + m[1] + ') — Authorized Approval' : String(r || '');
}
function approverRole_(i) { return i === 0 ? 'APPROVER' : 'APPROVER_' + (i + 1); }
/** Mandatory reviewers/approvers list (Settings.APPROVERS JSON, falls back to APPROVER_NAME/TITLE/EMAIL). */
function approversList_() {
  let list = [];
  try { list = JSON.parse(setting_('APPROVERS') || '[]'); } catch (e) { list = []; }
  list = (list || []).map(function (a) { return { name: String(a.name || '').trim(), title: String(a.title || '').trim(), email: lc_(a.email) }; }).filter(function (a) { return a.name; });
  if (!list.length) list = [{ name: setting_('APPROVER_NAME') || 'محمد المهدي', title: setting_('APPROVER_TITLE') || 'مدير التشغيل', email: lc_(setting_('APPROVER_EMAIL') || CONFIG.OWNER) }];
  return list;
}
const METHOD_AR = { IN_PERSON: 'توقيع حضوري', SAVED: 'توقيع محفوظ', REMOTE: 'توقيع عن بُعد (رابط آمن)' };
const STATUS_AR = {
  PENDING_HANDOVER: 'بانتظار توقيع التسليم', ISSUED: 'مُسلَّم — عهدة نشطة',
  PENDING_RETURN: 'بانتظار توقيع الإرجاع', RETURNED: 'مُعاد — أُخليت العهدة', CANCELLED: 'ملغاة'
};
const ACTIVE_STATUSES = ['PENDING_HANDOVER', 'ISSUED', 'PENDING_RETURN'];

/* ============================ Web entry ============================ */
/** Runs setup() automatically once after each new deployed version (idempotent schema migration). */
function autoMigrate_() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('SCHEMA_VERSION') === APP_VERSION) return;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return;
  try {
    if (props.getProperty('SCHEMA_VERSION') !== APP_VERSION) { setup(); props.setProperty('SCHEMA_VERSION', APP_VERSION); }
  } catch (err) { console.error('autoMigrate', err); } finally { lock.releaseLock(); }
}

function doGet(e) {
  autoMigrate_();
  const p = (e && e.parameter) || {};
  const email = currentEmail_();
  if (!email || !isDomain_(email)) return page_('Denied', { reason: 'domain', email: email || '' }, 'غير مصرح');
  logAccess_(email, p.sign ? 'sign-link' : 'app');
  if (p.sign) return page_('Sign', { token: String(p.sign), email: email }, 'توقيع إلكتروني');
  if (p.page === 'mysig') return page_('MySig', { email: email, name: nameOf_(email) }, 'توقيعي');
  const role = roleOf_(email);
  if (!role) return page_('Denied', { reason: 'list', email: email }, 'طلب صلاحية');
  return page_('Index', { email: email, role: role, name: nameOf_(email) }, CONFIG.APP_TITLE);
}

function page_(file, data, title) {
  const t = HtmlService.createTemplateFromFile(file);
  const boot = Object.assign({ version: APP_VERSION, config: publicConfig_() }, data);
  t.boot = JSON.stringify(boot).replace(/</g, '\\u003c');
  return t.evaluate()
    .setTitle(title + ' · ITOC')
    .setFaviconUrl(CONFIG.FAVICON)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function getAppUrl() { return ScriptApp.getService().getUrl(); }
function include(f) { return HtmlService.createHtmlOutputFromFile(f).getContent(); }

function publicConfig_() {
  return {
    appTitle: CONFIG.APP_TITLE, appTitleEn: CONFIG.APP_TITLE_EN, domain: CONFIG.DOMAIN,
    formsHub: CONFIG.FORMS_HUB, support: CONFIG.SUPPORT_EMAIL,
    logos: (typeof LOGOS_EMBED !== 'undefined' ? LOGOS_EMBED : CONFIG.LOGOS)
  };
}

/** Help video bytes for the «المساعدة» tab (read with the owner's access, so the Drive file stays private). */
function getHelpVideo() {
  const e = currentEmail_();
  if (!e || !isDomain_(e)) throw new Error('غير مصرح');
  const blob = DriveApp.getFileById(CONFIG.HELP_VIDEO_ID).getBlob();
  return { mime: blob.getContentType() || 'video/mp4', b64: Utilities.base64Encode(blob.getBytes()) };
}

/* ============================ Setup ============================ */
/** Run once from the editor: builds all sheets, seeds lists, settings and the owner account. */
function setup() {
  const s = ss_();
  Object.keys(HEAD).forEach(function (n) {
    const sh = sh_(n);
    sh.getRange(1, 1, 1, HEAD[n].length).setValues([HEAD[n]])
      .setFontWeight('bold').setBackground('#501e8c').setFontColor('#ffffff');
    sh.getRange(1, 1, sh.getMaxRows(), HEAD[n].length).setNumberFormat('@');
    sh.setFrozenRows(1);
    try { sh.setRightToLeft(true); } catch (e) { }
  });
  // remove the initial placeholder tab created with the file
  s.getSheets().forEach(function (sh) {
    if (!HEAD[sh.getName()] && sh.getLastRow() <= 1 && s.getSheets().length > 1) s.deleteSheet(sh);
  });
  // owner
  const users = readAll_('Users');
  if (!users.some(function (u) { return lc_(u.Email) === CONFIG.OWNER; })) {
    append_('Users', { Email: CONFIG.OWNER, Name: 'Mohamed ElMahdy', Role: 'Admin', Active: 'TRUE', AddedAt: nowIso_() });
  }
  seedTeamUsers_();
  // lists
  const lists = sh_('Lists');
  const units = ['حبة — Each', 'جهاز — Unit', 'طقم — Set', 'علبة — Box', 'كرتون — Carton', 'رزمة — Pack'];
  if (lists.getLastRow() > 1 && !lists.getRange(2, 2).getValue()) {
    const deps = departmentsFlat_();
    lists.getRange(2, 2, deps.length, 1).setValues(deps.map(function (n) { return [n]; }));
  }
  if (lists.getLastRow() > 1 && !lists.getRange(2, 4).getValue()) {
    lists.getRange(2, 4, units.length, 1).setValues(units.map(function (u) { return [u]; }));
  }
  if (lists.getLastRow() <= 1) {
    const types = ['حاسب محمول (لابتوب)', 'حاسب مكتبي', 'شاشة', 'طابعة', 'طابعة متعددة الوظائف (MFP)', 'حبر / تونر طابعة', 'جهاز لوحي (تابلت)', 'هاتف IP', 'ماسح ضوئي',
      'جهاز عرض (بروجكتور)', 'كاميرا / ويب كام', 'سماعة رأس', 'جهاز شبكة (راوتر/سويتش/نقطة وصول)', 'وحدة تخزين خارجية',
      'ملحقات (ماوس/لوحة مفاتيح/شاحن)', 'أخرى'];
    const conds = ['جديد', 'ممتاز', 'جيد', 'مقبول', 'يحتاج صيانة', 'تالف', 'مفقود'];
    const n = Math.max(types.length, conds.length);
    const rows = [];
    const deps = departmentsFlat_();
    const n2 = Math.max(n, deps.length);
    for (let i = 0; i < n2; i++) rows.push([types[i] || '', deps[i] || '', conds[i] || '', units[i] || '']);
    lists.getRange(2, 1, rows.length, 4).setValues(rows);
  }
  // settings
  const defaults = [
    ['SIG_DISPLAY', 'image', 'image = عرض صورة التوقيع في المحضر · stamp = ختم "موقّع إلكترونياً" فقط'],
    ['ACCESS_MODE', 'DOMAIN', 'DOMAIN = كل منسوبي الجامعة @sr.edu.sa بالدور الافتراضي أدناه · LIST = المستخدمون المضافون فقط'],
    ['DOMAIN_DEFAULT_ROLE', 'Member', 'الدور الافتراضي لمنسوبي الجامعة غير المضافين: Member = عُهدي وتواقيعي فقط · Viewer = استعراض الكل'],
    ['NOTIFY_ON_COMPLETE', 'yes', 'إرسال نسخة PDF من المحضر للمستلم والمُسلِّم عند اكتمال التواقيع'],
    ['TXN_PREFIX', 'DH', 'بادئة رقم المعاملة (DH-2026-0001)'],
    ['REQ_SEQ_START', '1', 'أول رقم في تسلسل طلب الصرف — اضبطه ليكمل تسلسل الدفاتر الورقية'],
    ['REQ_SEQ_DIGITS', '5', 'عدد خانات رقم طلب الصرف (00001)'],
    ['APPROVAL_MANDATORY', 'yes', 'yes = المراجعة والاعتماد إلزامية في كل معاملة تسليم بالمراجع المحدد أدناه'],
    ['APPROVER_NAME', 'محمد المهدي', 'اسم المراجع / المعتمِد الإلزامي'],
    ['APPROVER_TITLE', 'مدير التشغيل', 'منصب المراجع / المعتمِد'],
    ['APPROVER_EMAIL', 'm.elmahdy@sr.edu.sa', 'البريد الجامعي للمراجع / المعتمِد'],
    ['APPROVERS', '', 'قائمة المراجعين / المعتمدين الإلزاميين (JSON: name, title, email) — تُدار من صفحة الإعدادات']
  ];
  const have = readAll_('Settings').map(function (r) { return r.Key; });
  defaults.forEach(function (d) { if (have.indexOf(d[0]) < 0) append_('Settings', { Key: d[0], Value: d[1], Description: d[2] }); });
  // one-time migration (2026-12-01): open the platform to every @sr.edu.sa account
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('MIG_DOMAIN_ACCESS')) {
    const am = readAll_('Settings').find(function (r) { return r.Key === 'ACCESS_MODE'; });
    if (am) update_('Settings', am._row, { Value: 'DOMAIN', Description: defaults[1][2] });
    props.setProperty('MIG_DOMAIN_ACCESS', nowIso_());
    _settings = null;
  }
  savedFolder_();
  return 'Setup complete · v' + APP_VERSION;
}

/* ITOC Team Directory v1.0 (2026-10-14) — added as Editor users on setup; existing users/roles are never changed. */
const TEAM_SEED = [
 {
  "Email": "nabounar@sr.edu.sa",
  "Name": "Dr. Nasser Abounar",
  "Department": "الإدارة التنفيذية للاتصالات وتقنية المعلومات"
 },
 {
  "Email": "m.elmahdy@sr.edu.sa",
  "Name": "Mohamed ElMahdy",
  "Department": "مركز عمليات تقنية المعلومات (ITOC)"
 },
 {
  "Email": "m.nawaz@sr.edu.sa",
  "Name": "Mohamed Nawaz",
  "Department": "الشبكات والأمن السيبراني (NOC)"
 },
 {
  "Email": "m.omar@sr.edu.sa",
  "Name": "Mohamed Omar",
  "Department": "مركز الدعم والخدمات الرقمية (DSSC)"
 },
 {
  "Email": "m.saleh@sr.edu.sa",
  "Name": "Mohamed Saleh",
  "Department": "AAU"
 },
 {
  "Email": "a.alrowedan@sr.edu.sa",
  "Name": "Ammar Alrowedan",
  "Department": "مركز الدعم والخدمات الرقمية (DSSC)"
 },
 {
  "Email": "n.alrashidi@sr.edu.sa",
  "Name": "Nayed Alrashidi",
  "Department": "مركز الدعم والخدمات الرقمية (DSSC)"
 },
 {
  "Email": "a.alawaji@sr.edu.sa",
  "Name": "Abd Alazez Alawaji",
  "Department": "مركز الدعم والخدمات الرقمية (DSSC)"
 },
 {
  "Email": "a.alaqeel@sr.edu.sa",
  "Name": "Azzam Alaqeel",
  "Department": "مركز الدعم والخدمات الرقمية (DSSC)"
 },
 {
  "Email": "a.alolayan@sr.edu.sa",
  "Name": "Asma Alolayan",
  "Department": "مركز الدعم والخدمات الرقمية (DSSC)"
 },
 {
  "Email": "s.albusayli@sr.edu.sa",
  "Name": "Shath Albusyli",
  "Department": "مركز الدعم والخدمات الرقمية (DSSC)"
 },
 {
  "Email": "i.almutairi@sr.edu.sa",
  "Name": "Inshrah Almutairi",
  "Department": "مركز الدعم والخدمات الرقمية (DSSC)"
 },
 {
  "Email": "a.elnadi@sr.edu.sa",
  "Name": "عاطف النادي",
  "Department": "الشبكات والأمن السيبراني (NOC)"
 }
];
function seedTeamUsers_() {
  const have = {};
  readAll_('Users').forEach(function (u) { have[lc_(u.Email)] = true; });
  TEAM_SEED.forEach(function (m) {
    const e = lc_(m.Email);
    if (!e || have[e] || !isDomain_(e)) return;
    append_('Users', { Email: e, Name: m.Name, Role: e === CONFIG.OWNER ? 'Admin' : 'Editor', Active: 'TRUE', AddedAt: nowIso_(), Department: m.Department, UpdatedAt: nowIso_(), UpdatedBy: 'ITOC Team Directory v1.0' });
    have[e] = true;
  });
}

/* ============================ Auth ============================ */
function currentEmail_() { return lc_(Session.getActiveUser().getEmail()); }
function isDomain_(e) { return /@/.test(e) && e.split('@')[1] === CONFIG.DOMAIN; }
function lc_(s) { return String(s || '').trim().toLowerCase(); }
function isActive_(u) { return !(u.Active === false || String(u.Active).toUpperCase() === 'FALSE'); }

/* Permission model — roles are presets; role "Custom" uses the Permissions column. */
const PERMS = {
  view: 'استعراض السجل ولوحة المتابعة والتقارير',
  handover: 'إنشاء معاملات التسليم',
  return: 'تسجيل الإرجاع وإخلاء العهدة',
  sign: 'التوقيع الحضوري وإعادة إرسال روابط التوقيع',
  export: 'تصدير CSV وطباعة التقارير',
  cancel: 'إلغاء المعاملات وإعادة توليد PDF',
  users: 'إدارة المستخدمين والصلاحيات وطلبات الوصول',
  settings: 'إعدادات المنصة والقوائم وسجل الدخول',
  own: 'استعراض عُهده ومعاملاته فقط والتوقيع على ما يخصه'
};
const ROLE_PERMS = {
  Admin: Object.keys(PERMS),
  Editor: ['view', 'handover', 'return', 'sign', 'export'],
  Viewer: ['view', 'export'],
  Member: ['own']
};
ROLE_PERMS.Admin = ROLE_PERMS.Admin.filter(function (p) { return p !== 'own'; });
const ROLE_LABELS = { Admin: 'مسؤول (Admin)', Editor: 'محرر (Editor)', Viewer: 'مشاهد (Viewer)', Member: 'منسوب (Member) — عُهدي فقط', Custom: 'مخصص (Custom)' };
function domainRole_() {
  if (setting_('ACCESS_MODE') !== 'DOMAIN') return '';
  const r = setting_('DOMAIN_DEFAULT_ROLE') || 'Member';
  return ROLE_PERMS[r] ? r : 'Member';
}

function userRec_(email) { return readAll_('Users').find(function (x) { return lc_(x.Email) === email; }); }
function permsOf_(email) {
  if (email === CONFIG.OWNER) return ROLE_PERMS.Admin.slice();
  const u = userRec_(email);
  if (u && !isActive_(u)) return [];
  const role = u ? (u.Role || 'Viewer') : domainRole_();
  if (!role) return [];
  if (role === 'Custom') {
    return String(u.Permissions || '').split(',').map(function (x) { return x.trim(); }).filter(function (x) { return PERMS[x]; });
  }
  return (ROLE_PERMS[role] || ROLE_PERMS.Viewer).slice();
}
function needPerm_(perm) {
  const e = currentEmail_();
  if (!e || !isDomain_(e)) throw new Error('غير مصرح: يلزم الدخول بحساب @' + CONFIG.DOMAIN);
  const perms = permsOf_(e);
  const list = [].concat(perm);
  if (!perms.length || !list.some(function (p) { return perms.indexOf(p) > -1; })) throw new Error('لا تملك صلاحية: ' + list.map(function (p) { return PERMS[p] || p; }).join(' / '));
  return { email: e, role: roleOf_(e), name: nameOf_(e), perms: perms };
}

function roleOf_(email) {
  if (email === CONFIG.OWNER) return 'Admin';
  const u = readAll_('Users').find(function (x) { return lc_(x.Email) === email; });
  if (u) return isActive_(u) && permsOf_(email).length ? (u.Role || 'Viewer') : null;
  return domainRole_() || null;
}

function nameOf_(email) {
  const u = readAll_('Users').find(function (x) { return lc_(x.Email) === email; });
  return (u && u.Name) || email.split('@')[0];
}

function need_(min) {
  const e = currentEmail_();
  if (!e || !isDomain_(e)) throw new Error('غير مصرح: يلزم الدخول بحساب @' + CONFIG.DOMAIN);
  const r = roleOf_(e);
  const rank = { Viewer: 1, Editor: 2, Admin: 3 };
  if (!r || rank[r] < rank[min]) throw new Error('لا تملك الصلاحية اللازمة لهذا الإجراء');
  return { email: e, role: r, name: nameOf_(e) };
}

function logAccess_(email, action) {
  try {
    const d = new Date();
    append_('AccessLog', {
      Timestamp: nowIso_(), Email: email, Date: Utilities.formatDate(d, CONFIG.TZ, 'yyyy-MM-dd'),
      Time: Utilities.formatDate(d, CONFIG.TZ, 'HH:mm:ss'), Action: action
    });
  } catch (e) { }
}

function requestAccess(note) {
  const e = currentEmail_();
  if (!e || !isDomain_(e)) throw new Error('غير مصرح');
  const pend = readAll_('AccessRequests').find(function (r) { return lc_(r.Email) === e && r.Status === 'PENDING'; });
  if (pend) update_('AccessRequests', pend._row, { Note: note || pend.Note, Timestamp: nowIso_() });
  else append_('AccessRequests', { Timestamp: nowIso_(), Email: e, Note: note || '', Status: 'PENDING' });
  const admins = [CONFIG.OWNER].concat(readAll_('Users').filter(function (u) { return isActive_(u) && permsOf_(lc_(u.Email)).indexOf('users') > -1; }).map(function (u) { return lc_(u.Email); }))
    .filter(function (x, i, a) { return a.indexOf(x) === i; });
  sendMail_(admins.join(','), 'طلب صلاحية — ' + CONFIG.APP_TITLE,
    mailWrap_('طلب صلاحية دخول', '<p>يطلب المستخدم <b>' + esc_(e) + '</b> صلاحية الدخول إلى المنصة.</p>' +
      (note ? '<p>ملاحظة: ' + esc_(note) + '</p>' : '') + '<p>للمراجعة والاعتماد: تبويب <b>المستخدمون والصلاحيات</b> في المنصة.</p><p><a href="' + ScriptApp.getService().getUrl() + '">فتح المنصة</a></p>'));
  logAccess_(e, 'access-request');
  return true;
}

/* ============================ Sheet helpers ============================ */
let _ss = null, _settings = null;
function ss_() { return _ss || (_ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID)); }

function sh_(name) {
  const s = ss_();
  let sh = s.getSheetByName(name);
  if (!sh) {
    sh = s.insertSheet(name);
    sh.getRange(1, 1, 1, HEAD[name].length).setValues([HEAD[name]])
      .setFontWeight('bold').setBackground('#501e8c').setFontColor('#ffffff');
    sh.getRange(1, 1, sh.getMaxRows(), HEAD[name].length).setNumberFormat('@');
    sh.setFrozenRows(1);
  }
  return sh;
}

function readAll_(name) {
  const sh = sh_(name);
  const last = sh.getLastRow();
  if (last < 2) return [];
  const h = HEAD[name];
  const v = sh.getRange(2, 1, last - 1, h.length).getValues();
  const out = [];
  v.forEach(function (r, i) {
    if (r.join('') === '') return;
    const o = { _row: i + 2 };
    h.forEach(function (k, j) { o[k] = norm_(r[j]); });
    out.push(o);
  });
  return out;
}

function norm_(x) {
  if (x instanceof Date) return Utilities.formatDate(x, CONFIG.TZ, "yyyy-MM-dd'T'HH:mm:ss");
  return x === null || x === undefined ? '' : x;
}

function append_(name, obj) {
  const sh = sh_(name);
  const row = HEAD[name].map(function (k) { return obj[k] === undefined || obj[k] === null ? '' : String(obj[k]); });
  sh.appendRow(row);
  return sh.getLastRow();
}

function update_(name, row, obj) {
  const sh = sh_(name), h = HEAD[name];
  const r = sh.getRange(row, 1, 1, h.length);
  const v = r.getValues()[0].map(norm_);
  Object.keys(obj).forEach(function (k) { const i = h.indexOf(k); if (i > -1) v[i] = obj[k] === null ? '' : String(obj[k]); });
  r.setValues([v]);
}

function strip_(o) { const c = Object.assign({}, o); delete c._row; delete c.Token; return c; }

function setting_(k) {
  if (!_settings) {
    _settings = {};
    readAll_('Settings').forEach(function (r) { _settings[r.Key] = String(r.Value); });
  }
  return _settings[k];
}
function settingsObj_() { setting_('x'); return Object.assign({}, _settings); }

function getLists_() {
  const sh = sh_('Lists');
  const out = { DeviceTypes: [], Departments: [], Conditions: [], Units: [] };
  const last = sh.getLastRow();
  if (last < 2) return out;
  const v = sh.getRange(2, 1, last - 1, 4).getValues();
  v.forEach(function (r) {
    if (r[0]) out.DeviceTypes.push(String(r[0]));
    if (r[1]) out.Departments.push(String(r[1]));
    if (r[2]) out.Conditions.push(String(r[2]));
    if (r[3]) out.Units.push(String(r[3]));
  });
  return out;
}

function nowIso_() { return Utilities.formatDate(new Date(), CONFIG.TZ, "yyyy-MM-dd'T'HH:mm:ss"); }
function esc_(s) {
  return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function fmtDT_(s) { s = String(s || ''); return s ? s.replace('T', ' ').slice(0, 16) : ''; }
function d10_(s) { return String(s || '').slice(0, 10); }

/* ============================ Bootstrap & reads ============================ */
function getBootstrap() {
  const me = needPerm_(['view', 'own']);
  return {
    me: me, perms: me.perms, permLabels: PERMS, approvers: approversList_(), nextReqNo: nextReqNo_(), lists: getLists_(), settings: settingsObj_(), saved: savedSigDataUrl_(me.email),
    users: readAll_('Users').filter(isActive_).map(function (u) { return { email: lc_(u.Email), name: u.Name, role: u.Role }; }),
    deptGroups: deptGroups_(), url: ScriptApp.getService().getUrl(), version: APP_VERSION,
    sheetUrl: ss_().getUrl(), folderUrl: DriveApp.getFolderById(CONFIG.TXN_FOLDER_ID).getUrl()
  };
}

/** Official grouped list + any local additions an admin entered in the Lists sheet. */
function deptGroups_() {
  const official = departmentsFlat_();
  const extra = getLists_().Departments.filter(function (n) { return official.indexOf(n) < 0; });
  const groups = SRU_DEPARTMENTS.groups.map(function (g) { return { label: g.label, items: g.items, parents: g.parents || {} }; });
  if (extra.length) groups.push({ label: 'جهات أخرى (إضافة محلية)', items: extra, parents: {} });
  return groups;
}

/* ---------- Extension lookup (الرقم الداخلي) — source: Google Contacts ---------- */
/* Primary: Google Workspace directory (domain profiles) + the owner's own contacts (Connections) via the People API.
   "Other contacts" are intentionally excluded. Fallback: the SRU Contact Directory backend sheet.
   Overrides sheet of the Contact Directory (NameAr / Extension / Hidden…) is applied on top of both. */
const GC_MASK = 'names,emailAddresses,phoneNumbers,organizations,photos,externalIds';

function splitPhones_(arr) {
  let ext = '', mob = '';
  (arr || []).forEach(function (ph) {
    const v = String(ph.value || ph.canonicalForm || '');
    const m = v.match(/(?:ext\.?|x|تحويلة|#)\s*(\d{3,6})/i);
    const d = v.replace(/\D/g, '');
    if (m) { ext = ext || m[1]; const rest = v.slice(0, m.index).replace(/\D/g, ''); if (rest.length >= 9) mob = mob || v.slice(0, m.index).trim(); return; }
    if (d.length >= 3 && d.length <= 5) ext = ext || d;
    else if (d.length >= 9) mob = mob || v.trim();
  });
  return { ext: ext, mobile: mob };
}

function personRec_(p, source) {
  const emails = (p.emailAddresses || []).map(function (e) { return lc_(e.value); }).filter(isDomain_);
  if (!emails.length) return null;
  const names = (p.names || []).map(function (n) { return n.displayName || ''; }).filter(String);
  const ar = names.find(function (n) { return /[\u0600-\u06FF]/.test(n); });
  const en = names.find(function (n) { return !/[\u0600-\u06FF]/.test(n); });
  const ph = splitPhones_(p.phoneNumbers);
  const org = (p.organizations || [])[0] || {};
  const ext = ((p.externalIds || []).find(function (x) { return /organization|employee|id/i.test(x.type || ''); }) || (p.externalIds || [])[0] || {}).value || '';
  const photo = ((p.photos || []).find(function (x) { return !x.default; }) || {}).url || '';
  return {
    email: emails[0], name: ar || en || '', nameEn: en || '', ext: ph.ext, mobile: ph.mobile,
    dept: org.department || '', title: org.title || '', empId: String(ext || ''), photo: photo, source: source
  };
}

function googleContacts_(force) {
  const cache = CacheService.getScriptCache();
  if (!force) {
    const n = Number(cache.get('gc_n') || 0);
    if (n) {
      let s = '';
      for (let i = 0; i < n; i++) { const c = cache.get('gc_' + i); if (c === null) { s = ''; break; } s += c; }
      if (s) { try { return JSON.parse(s); } catch (e) { } }
    }
  }
  const map = {};
  const add = function (p, src) {
    const r = personRec_(p, src);
    if (!r) return;
    const cur = map[r.email];
    if (!cur) { map[r.email] = r; return; }
    Object.keys(r).forEach(function (k) { if (!cur[k] && r[k]) cur[k] = r[k]; });
    if (cur.source.indexOf(src) < 0) cur.source += ', ' + src;
  };
  let tok = null;
  do {
    const res = People.People.listDirectoryPeople({ readMask: GC_MASK, sources: ['DIRECTORY_SOURCE_TYPE_DOMAIN_PROFILE'], pageSize: 1000, pageToken: tok || undefined });
    (res.people || []).forEach(function (p) { add(p, 'directory'); });
    tok = res.nextPageToken;
  } while (tok);
  tok = null;
  do {
    const res = People.People.Connections.list('people/me', { personFields: GC_MASK, pageSize: 1000, pageToken: tok || undefined });
    (res.connections || []).forEach(function (p) { add(p, 'contacts'); });
    tok = res.nextPageToken;
  } while (tok);
  const list = Object.keys(map).map(function (k) { return map[k]; });
  try {
    const s = JSON.stringify(list), size = 90000, n = Math.ceil(s.length / size), obj = { gc_n: String(n) };
    for (let i = 0; i < n; i++) obj['gc_' + i] = s.slice(i * size, (i + 1) * size);
    cache.putAll(obj, 1800);
  } catch (e) { }
  return list;
}

function contactsSheet_() {
  const book = SpreadsheetApp.openById(CONFIG.CONTACTS_SHEET_ID);
  const rows = function (name) {
    const sh = book.getSheetByName(name);
    if (!sh || sh.getLastRow() < 2) return [];
    const v = sh.getDataRange().getDisplayValues();
    const h = v.shift().map(function (x) { return String(x).split('(')[0].trim().toLowerCase(); });
    return v.map(function (r) { const o = {}; h.forEach(function (k, i) { o[k] = String(r[i] || '').trim(); }); return o; });
  };
  return {
    overrides: rows('Overrides'),
    directory: rows('Directory').map(function (d) {
      return {
        email: lc_(d.email), name: d.name && d.name.indexOf('@') < 0 ? d.name : '', ext: String(d.extension || '').replace(/\D/g, ''),
        mobile: d.mobile || '', dept: d.department || '', title: d.title || '', photo: d.photo || '', source: 'sheet'
      };
    })
  };
}

function contactsIndex_(force) {
  let list = null, source = 'Google Contacts', sheet = null;
  try { list = googleContacts_(force); } catch (err) { console.warn('People API', err); }
  try { sheet = contactsSheet_(); } catch (err) { console.warn('Contacts sheet', err); }
  if (!list || !list.length) { list = sheet ? sheet.directory : []; source = 'Contact Directory sheet'; }
  const ov = {};
  ((sheet && sheet.overrides) || []).forEach(function (o) { if (o.email) ov[lc_(o.email)] = o; });
  list = list.map(function (c) {
    const o = ov[c.email];
    if (!o) return c;
    if (/^(true|yes|1|نعم)$/i.test(o.hidden || '')) return null;
    return Object.assign({}, c, {
      name: o.namear || c.name, ext: String(o.extension || c.ext || '').replace(/\D/g, ''), mobile: o.mobile || c.mobile,
      dept: o.department || c.dept, title: o.title || c.title
    });
  }).filter(function (c) { return c && c.email; });
  return { list: list, source: source };
}

/** Run once from the editor after deploying (grants the Contacts / Directory scopes), or from Settings to refresh. */
function refreshContacts() {
  if (currentEmail_()) needPerm_('settings');
  const idx = contactsIndex_(true);
  const withExt = idx.list.filter(function (c) { return c.ext; }).length;
  return { count: idx.list.length, withExt: withExt, source: idx.source, at: nowIso_() };
}
function authorizeContacts() { console.log(JSON.stringify(refreshContacts())); }

/** Finds people by internal extension (or e-mail) and enriches them with data from previous handovers. */
function lookupContact(q) {
  needPerm_(['handover', 'return']);
  q = q || {};
  const ext = String(q.ext || '').replace(/\D/g, ''), email = lc_(q.email);
  if (!ext && !email) return { matches: [] };
  const key = 'lk_' + (ext || email);
  const cache = CacheService.getScriptCache();
  const hit = cache.get(key);
  if (hit) return JSON.parse(hit);
  let list = [], source = '';
  try { const idx = contactsIndex_(false); list = idx.list; source = idx.source; } catch (err) { return { matches: [], error: 'تعذر قراءة دليل الاتصال: ' + err.message }; }
  const matches = list.filter(function (c) { return ext ? c.ext === ext : c.email === email; }).slice(0, 8);
  const past = readAll_('Transactions');
  matches.forEach(function (m) {
    const t = past.filter(function (x) { return lc_(x.RecipientEmail) === m.email; }).pop();
    if (t) {
      m.empId = m.empId || t.RecipientEmployeeID || ''; m.jobTitle = t.RecipientJobTitle || '';
      if (!m.mobile) m.mobile = t.RecipientMobile || '';
      m.lastDept = t.RecipientDept || '';
      if (!m.name) m.name = t.RecipientName || '';
    }
    m.official = departmentsFlat_().indexOf(m.lastDept || m.dept) > -1 ? (m.lastDept || m.dept) : '';
  });
  const out = { matches: matches, source: source };
  try { cache.put(key, JSON.stringify(out), 600); } catch (e) { }
  return out;
}

/** Transactions a user is a party to (recipient, returner, requester, approver, deliverer, or any signer). */
function involves_(t, email, sigs) {
  return [t.RecipientEmail, t.ReturnedByEmail, t.RequesterEmail, t.ApproverEmail, t.DeliveredByEmail, t.ReceivedBackByEmail].map(lc_).indexOf(email) > -1 ||
    sigs.some(function (s) { return s.TxnID === t.TxnID && lc_(s.SignerEmail) === email; });
}
function listTransactions() {
  const me = needPerm_(['view', 'own']);
  const allSigs = readAll_('Signatures');
  let txns = readAll_('Transactions');
  if (me.perms.indexOf('view') < 0) txns = txns.filter(function (t) { return involves_(t, me.email, allSigs); });
  const ids = {};
  txns.forEach(function (t) { ids[t.TxnID] = true; });
  return {
    scope: me.perms.indexOf('view') > -1 ? 'all' : 'own',
    txns: txns.map(strip_),
    devices: readAll_('Devices').filter(function (d) { return ids[d.TxnID]; }).map(strip_),
    sigs: allSigs.filter(function (s) { return ids[s.TxnID]; }).map(function (s) {
      return {
        TxnID: s.TxnID, Stage: s.Stage, Role: s.Role, SignerName: s.SignerName, SignerEmail: s.SignerEmail,
        Status: s.Status, Method: s.Method, RequestedAt: s.RequestedAt, SignedAt: s.SignedAt
      };
    })
  };
}

function getTxnFull_(id, withImages) {
  const txn = readAll_('Transactions').find(function (t) { return t.TxnID === id; });
  if (!txn) throw new Error('المعاملة غير موجودة: ' + id);
  const devices = readAll_('Devices').filter(function (d) { return d.TxnID === id; })
    .sort(function (a, b) { return Number(a.LineNo) - Number(b.LineNo); });
  const display = setting_('SIG_DISPLAY') || 'image';
  const sigs = readAll_('Signatures').filter(function (s) { return s.TxnID === id && s.Status !== 'VOID'; }).map(function (s) {
    if (withImages && s.FileId && s.Status === 'SIGNED') {
      try { s.dataUrl = 'data:image/png;base64,' + Utilities.base64Encode(DriveApp.getFileById(s.FileId).getBlob().getBytes()); } catch (e) { }
    }
    return s;
  });
  return { txn: txn, devices: devices, sigs: sigs, display: display };
}

function stageOf_(t) { return (t.Status === 'PENDING_RETURN' || t.Status === 'RETURNED' || t.ReturnDate) ? 'RETURN' : 'HANDOVER'; }

function getDocHtml(id) {
  const me = needPerm_(['view', 'own']);
  const f = getTxnFull_(id, true);
  if (me.perms.indexOf('view') < 0 && !involves_(f.txn, me.email, f.sigs)) throw new Error('لا تملك صلاحية عرض هذه المعاملة');
  return {
    html: docHtml_(f, stageOf_(f.txn), false), txn: strip_(f.txn), devices: f.devices.map(strip_),
    sigs: f.sigs.map(function (s) { const c = strip_(s); delete c.dataUrl; return c; }), role: me.role
  };
}

/* ============================ Handover ============================ */
function saveHandover(p) {
  const me = needPerm_('handover');
  p = p || {};
  const r = p.recipient || {}, dl = p.deliverer || {}, sg = p.signatures || {};
  const rq = p.requester || {};
  let ap = p.approver || {};
  const reqSame = rq.sameAsRecipient !== false;
  const mandatory = (setting_('APPROVAL_MANDATORY') || 'yes') === 'yes';
  const needApp = mandatory || p.approvalRequired !== false;
  const approvers = mandatory ? approversList_() : (needApp ? [{ name: ap.name, title: ap.title, email: lc_(ap.email) }] : []);
  if (approvers.length) ap = approvers[0];
  if (!reqSame && !rq.name) throw new Error('اسم مقدم الطلب مطلوب');
  if (needApp && !ap.name) throw new Error('اسم المعتمِد (Authorized Approval) مطلوب');
  if (!r.name) throw new Error('اسم المستلم مطلوب');
  if (!r.dept) throw new Error('الإدارة / الجهة مطلوبة');
  if (!p.handoverDate) throw new Error('تاريخ التسليم مطلوب');
  if (p.handoverType === 'مؤقتة' && !p.expectedReturnDate) throw new Error('حدد تاريخ الإرجاع المتوقع للعهدة المؤقتة');
  if (!dl.name) throw new Error('اسم المُسلِّم مطلوب');
  const devs = (p.devices || []).filter(function (d) { return d && (d.type || d.serial || d.asset); });
  if (!devs.length) throw new Error('أضف جهازاً واحداً على الأقل');
  devs.forEach(function (d, i) {
    if (!d.type) throw new Error('حدد نوع الجهاز / الصنف في السطر ' + (i + 1));
    if (!d.serial && !d.asset && !d.itemCode) throw new Error('أدخل رمز الصنف أو الرقم التسلسلي أو رقم الأصل في السطر ' + (i + 1));
    const qr = Number(d.qtyReq || 1), qi = Number(d.qtyIssued || qr);
    if (!(qr > 0) || !(qi >= 0)) throw new Error('الكمية غير صحيحة في السطر ' + (i + 1));
    if (qi > qr) throw new Error('الكمية المصروفة أكبر من المطلوبة في السطر ' + (i + 1));
  });
  if (!reqSame) checkSig_(sg.REQUESTER, rq.email, ROLE_AR.REQUESTER, me);
  approvers.forEach(function (a, i) { checkSig_(sg[approverRole_(i)], a.email, roleAr_(approverRole_(i)) + ' (' + a.name + ')', me); });
  checkSig_(sg.DELIVERER, dl.email, ROLE_AR.DELIVERER, me);
  checkSig_(sg.RECIPIENT, r.email, ROLE_AR.RECIPIENT, me);
  checkDuplicates_(devs);

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  let id;
  try {
    id = nextId_();
    const now = nowIso_();
    const folder = DriveApp.getFolderById(CONFIG.TXN_FOLDER_ID).createFolder(id + ' — ' + r.name);
    const devRows = devs.map(function (d, i) {
      return {
        TxnID: id, LineNo: i + 1, DeviceType: d.type, Brand: d.brand, Model: d.model, SerialNumber: String(d.serial || '').trim(),
        AssetTag: String(d.asset || '').trim(), Accessories: d.accessories, ConditionOut: d.condition, ReturnCondition: '', ReturnNotes: '',
        ItemCode: String(d.itemCode || '').trim(), Unit: d.unit || '', QtyRequested: Number(d.qtyReq || 1),
        QtyIssued: d.qtyIssued === '' || d.qtyIssued === undefined ? Number(d.qtyReq || 1) : Number(d.qtyIssued), Remarks: d.remarks || ''
      };
    });
    append_('Transactions', {
      TxnID: id, CreatedAt: now, CreatedBy: me.email, Status: 'PENDING_HANDOVER',
      RecipientName: r.name, RecipientEmployeeID: r.empId, RecipientEmail: lc_(r.email), RecipientMobile: r.mobile,
      RecipientDept: r.dept, RecipientJobTitle: r.jobTitle, HandoverType: p.handoverType || 'دائمة', Purpose: p.purpose,
      HandoverDate: p.handoverDate, ExpectedReturnDate: p.expectedReturnDate, DevicesCount: devRows.length,
      DevicesSummary: summary_(devRows), HandoverNotes: p.notes, DeliveredByName: dl.name, DeliveredByEmail: lc_(dl.email),
      FolderId: folder.getId(), FolderUrl: folder.getUrl(), UpdatedAt: now, AppVersion: APP_VERSION,
      RequisitionNo: nextReqNo_(), RecipientExtension: String(r.ext || '').trim(),
      RequesterName: reqSame ? r.name : rq.name, RequesterEmail: lc_(reqSame ? r.email : rq.email),
      RequesterEmpID: reqSame ? r.empId : rq.empId, RequesterIsRecipient: reqSame ? 'TRUE' : 'FALSE',
      ApprovalRequired: needApp ? 'TRUE' : 'FALSE', ApproverName: needApp ? ap.name : '', ApproverTitle: needApp ? ap.title : '',
      ApproverEmail: needApp ? lc_(ap.email) : '', DeliveredByEmpID: dl.empId, FormRef: FORM_REF,
      ApproversJson: JSON.stringify(approvers)
    });
    devRows.forEach(function (d) { append_('Devices', d); });
    const signers = [];
    if (!reqSame) signers.push({ role: 'REQUESTER', name: rq.name, email: rq.email, sig: sg.REQUESTER });
    approvers.forEach(function (a, i) { signers.push({ role: approverRole_(i), name: a.name, email: a.email, sig: sg[approverRole_(i)] }); });
    signers.push({ role: 'DELIVERER', name: dl.name, email: dl.email, sig: sg.DELIVERER });
    signers.push({ role: 'RECIPIENT', name: r.name, email: r.email, sig: sg.RECIPIENT });
    addSigners_(id, 'HANDOVER', signers, folder, me);
  } finally { lock.releaseLock(); }
  return afterSign_(id);
}

function checkSig_(s, email, label, me) {
  if (!s || !s.method) throw new Error('حدد طريقة التوقيع: ' + label);
  if (s.method === 'draw' && !/^data:image\/png;base64,/.test(s.dataUrl || '')) throw new Error('التوقيع مطلوب: ' + label);
  if (s.method === 'saved' && lc_(email) !== me.email) throw new Error('التوقيع المحفوظ متاح فقط لصاحب الحساب: ' + label);
  if (s.method === 'saved' && !savedSigFileId_(me.email)) throw new Error('لا يوجد توقيع محفوظ لحسابك — احفظه من صفحة «توقيعي»');
  if (s.method === 'email' && !isDomain_(lc_(email))) throw new Error('طلب التوقيع عن بُعد يتطلب بريداً جامعياً @' + CONFIG.DOMAIN + ': ' + label);
}

function checkDuplicates_(devs) {
  const active = {};
  readAll_('Transactions').forEach(function (t) { if (ACTIVE_STATUSES.indexOf(t.Status) > -1) active[t.TxnID] = true; });
  const issued = readAll_('Devices').filter(function (d) { return active[d.TxnID]; });
  devs.forEach(function (d) {
    const sn = lc_(d.serial), at = lc_(d.asset);
    const hit = issued.find(function (x) { return (sn && lc_(x.SerialNumber) === sn) || (at && lc_(x.AssetTag) === at); });
    if (hit) throw new Error('الجهاز (' + (d.serial || d.asset) + ') مسجّل كعهدة نشطة في المعاملة ' + hit.TxnID + ' — يجب إرجاعه أولاً');
  });
}

/** Auto serial for the Materials Issue Requisition number (continues from Settings.REQ_SEQ_START). */
function nextReqNo_() {
  const start = Number(setting_('REQ_SEQ_START') || 1) || 1;
  const digits = Number(setting_('REQ_SEQ_DIGITS') || 5) || 5;
  let max = 0;
  readAll_('Transactions').forEach(function (t) { const n = Number(String(t.RequisitionNo || '').replace(/\D/g, '')); if (n > max) max = n; });
  const next = Math.max(max + 1, start);
  return ('0000000000' + next).slice(-Math.max(digits, String(next).length));
}

function nextId_() {
  const prefix = setting_('TXN_PREFIX') || 'DH';
  const year = Utilities.formatDate(new Date(), CONFIG.TZ, 'yyyy');
  const re = new RegExp('^' + prefix + '-' + year + '-(\\d+)$');
  let max = 0;
  readAll_('Transactions').forEach(function (t) { const m = String(t.TxnID).match(re); if (m) max = Math.max(max, Number(m[1])); });
  return prefix + '-' + year + '-' + ('000' + (max + 1)).slice(-4);
}

function summary_(devs) {
  return devs.map(function (d) {
    return (Number(d.QtyIssued) > 1 ? d.QtyIssued + '× ' : '') + [d.DeviceType, d.Brand, d.Model].filter(Boolean).join(' ') +
      (d.SerialNumber ? ' (' + d.SerialNumber + ')' : (d.ItemCode ? ' [' + d.ItemCode + ']' : ''));
  }).join(' | ');
}

/* ============================ Signatures ============================ */
function addSigners_(id, stage, list, folder, me) {
  const t = readAll_('Transactions').find(function (x) { return x.TxnID === id; });
  list.forEach(function (s) {
    const rec = {
      SigID: Utilities.getUuid().slice(0, 8), TxnID: id, Stage: stage, Role: s.role, SignerName: s.name,
      SignerEmail: lc_(s.email), Status: 'PENDING', Method: '', RequestedAt: nowIso_(), RequestedBy: me.email,
      SignedAt: '', SignedByAccount: '', FileId: '', Hash: '', Token: Utilities.getUuid()
    };
    rec._row = append_('Signatures', rec);
    const m = s.sig && s.sig.method;
    if (m === 'draw') applySignature_(rec, blobFromDataUrl_(s.sig.dataUrl), 'IN_PERSON', me.email, folder);
    else if (m === 'saved') applySignature_(rec, DriveApp.getFileById(savedSigFileId_(me.email)).getBlob(), 'SAVED', me.email, folder);
    else if (m === 'email') sendSignRequest_(rec, t);
  });
}

function blobFromDataUrl_(u) {
  const b64 = String(u).split(',')[1];
  return Utilities.newBlob(Utilities.base64Decode(b64), 'image/png', 'sig.png');
}

function applySignature_(rec, blob, method, account, folder) {
  folder = folder || DriveApp.getFolderById(readAll_('Transactions').find(function (x) { return x.TxnID === rec.TxnID; }).FolderId);
  const bytes = blob.getBytes();
  const signedAt = nowIso_();
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,
    bytes.concat(Utilities.newBlob([rec.TxnID, rec.Stage, rec.Role, account, signedAt].join('|')).getBytes()));
  const hash = digest.map(function (b) { return ('0' + (b & 0xff).toString(16)).slice(-2); }).join('');
  const file = folder.createFile(Utilities.newBlob(bytes, 'image/png', rec.TxnID + '_' + rec.Stage + '_' + rec.Role + '.png'));
  update_('Signatures', rec._row, {
    Status: 'SIGNED', Method: method, SignedAt: signedAt, SignedByAccount: account, FileId: file.getId(), Hash: hash, Token: ''
  });
}

function findSig_(id, stage, role) {
  return readAll_('Signatures').find(function (s) { return s.TxnID === id && s.Stage === stage && s.Role === role && s.Status !== 'VOID'; });
}

/** In-person signing from the record view (e.g. recipient signs on the technician's device later). */
function signInPerson(id, stage, role, val) {
  const me = needPerm_('sign');
  const s = findSig_(id, stage, role);
  if (!s) throw new Error('لا يوجد طلب توقيع');
  if (s.Status === 'SIGNED') throw new Error('تم التوقيع مسبقاً');
  checkSig_(val, s.SignerEmail, roleAr_(role), me);
  if (val.method === 'saved') applySignature_(s, DriveApp.getFileById(savedSigFileId_(me.email)).getBlob(), 'SAVED', me.email);
  else applySignature_(s, blobFromDataUrl_(val.dataUrl), 'IN_PERSON', me.email);
  return afterSign_(id);
}

/** Lets a signer sign their own pending signature from inside the platform (no e-mail link needed). */
function signMine(id, stage, role, val) {
  const email = currentEmail_();
  if (!email || !isDomain_(email)) throw new Error('غير مصرح');
  const s = findSig_(id, stage, role);
  if (!s || s.Status !== 'PENDING') throw new Error('لا يوجد توقيع معلّق');
  if (lc_(s.SignerEmail) !== email) throw new Error('هذا التوقيع مخصص لحساب آخر');
  if (val && val.method === 'saved') {
    const fid = savedSigFileId_(email);
    if (!fid) throw new Error('لا يوجد توقيع محفوظ');
    applySignature_(s, DriveApp.getFileById(fid).getBlob(), 'SAVED', email);
  } else {
    if (!val || !/^data:image\/png;base64,/.test(val.dataUrl || '')) throw new Error('التوقيع مطلوب');
    applySignature_(s, blobFromDataUrl_(val.dataUrl), 'REMOTE', email);
  }
  return afterSign_(id);
}

function resendSignRequest(id, stage, role) {
  needPerm_('sign');
  const s = findSig_(id, stage, role);
  if (!s || s.Status === 'SIGNED') throw new Error('لا يوجد توقيع معلّق');
  if (!isDomain_(s.SignerEmail)) throw new Error('لا يوجد بريد جامعي للموقّع');
  s.Token = Utilities.getUuid();
  update_('Signatures', s._row, { Token: s.Token, RequestedAt: nowIso_() });
  sendSignRequest_(s, readAll_('Transactions').find(function (x) { return x.TxnID === id; }));
  return true;
}

function sendSignRequest_(rec, t) {
  const url = ScriptApp.getService().getUrl() + '?sign=' + encodeURIComponent(rec.Token);
  const what = rec.Stage === 'HANDOVER' ? 'محضر تسليم عهدة أجهزة' : 'محضر إرجاع عهدة أجهزة';
  const body = '<p>السلام عليكم ' + esc_(rec.SignerName) + '،</p>' +
    '<p>مطلوب توقيعكم الإلكتروني بصفتكم <b>' + esc_(roleAr_(rec.Role)) + '</b> على ' + what + ' رقم <b>' + esc_(rec.TxnID) + '</b>.</p>' +
    (t ? '<p>المستلم: ' + esc_(t.RecipientName) + ' — ' + esc_(t.RecipientDept) + '<br>الأجهزة: ' + esc_(t.DevicesSummary) + '</p>' : '') +
    '<p style="margin:22px 0"><a href="' + url + '" style="background:#501e8c;color:#fff;padding:11px 22px;border-radius:4px;text-decoration:none;font-weight:bold">مراجعة المحضر والتوقيع</a></p>' +
    '<p style="color:#6b5a80;font-size:12px">لا يمكن فتح الرابط إلا بعد الدخول بحسابكم الجامعي ' + esc_(rec.SignerEmail) + '.</p>' +
    '<p style="color:#6b5a80;font-size:12px">يمكنكم رسم توقيعكم أو رفع صورته وحفظه مسبقاً من صفحة <a href="' + mySigUrl_() + '">توقيعي</a> لاستخدامه في أي توقيع لاحق.</p>';
  sendMail_(rec.SignerEmail, 'طلب توقيع إلكتروني — ' + what + ' ' + rec.TxnID, mailWrap_('طلب توقيع إلكتروني', body));
}

/* Remote signing via secure link */
function getSignRequest(token) {
  const email = currentEmail_();
  if (!email || !isDomain_(email)) throw new Error('غير مصرح');
  const s = readAll_('Signatures').find(function (x) { return x.Token && x.Token === token; });
  if (!s) {
    return { state: 'invalid' };
  }
  if (s.Status !== 'PENDING') return { state: 'done' };
  if (lc_(s.SignerEmail) !== email) return { state: 'mismatch', expected: maskEmail_(s.SignerEmail) };
  const f = getTxnFull_(s.TxnID, true);
  return {
    state: 'ok', sig: { TxnID: s.TxnID, Stage: s.Stage, Role: s.Role, RoleAr: roleAr_(s.Role), SignerName: s.SignerName, SignerEmail: s.SignerEmail },
    html: docHtml_(f, s.Stage, false), saved: savedSigDataUrl_(email)
  };
}

function submitRemoteSignature(token, val) {
  const email = currentEmail_();
  if (!email || !isDomain_(email)) throw new Error('غير مصرح');
  const s = readAll_('Signatures').find(function (x) { return x.Token && x.Token === token; });
  if (!s || s.Status !== 'PENDING') throw new Error('رابط التوقيع غير صالح أو تم التوقيع مسبقاً');
  if (lc_(s.SignerEmail) !== email) throw new Error('هذا الرابط مخصص لحساب آخر');
  if (val && val.method === 'saved') {
    const fid = savedSigFileId_(email);
    if (!fid) throw new Error('لا يوجد توقيع محفوظ');
    applySignature_(s, DriveApp.getFileById(fid).getBlob(), 'SAVED', email);
  } else {
    if (!val || !/^data:image\/png;base64,/.test(val.dataUrl || '')) throw new Error('التوقيع مطلوب');
    applySignature_(s, blobFromDataUrl_(val.dataUrl), 'REMOTE', email);
  }
  afterSign_(s.TxnID);
  return { ok: true, TxnID: s.TxnID };
}

function maskEmail_(e) { const p = String(e).split('@'); return p[0].slice(0, 2) + '•••@' + (p[1] || ''); }

/* After any signature: close the stage when all signers signed, produce PDF, update JSON snapshot. */
function afterSign_(id) {
  const t = readAll_('Transactions').find(function (x) { return x.TxnID === id; });
  const sigs = readAll_('Signatures').filter(function (s) { return s.TxnID === id && s.Status !== 'VOID'; });
  const done = function (stage) {
    const st = sigs.filter(function (s) { return s.Stage === stage; });
    return st.length > 0 && st.every(function (s) { return s.Status === 'SIGNED'; });
  };
  const now = nowIso_();
  if (t.Status === 'PENDING_HANDOVER' && done('HANDOVER')) {
    update_('Transactions', t._row, { Status: 'ISSUED', HandoverCompletedAt: now, UpdatedAt: now });
    const file = makePdf_(id, 'HANDOVER');
    update_('Transactions', t._row, { HandoverPdfUrl: file.getUrl() });
    notifyComplete_(id, 'HANDOVER', file);
  } else if (t.Status === 'PENDING_RETURN' && done('RETURN')) {
    update_('Transactions', t._row, { Status: 'RETURNED', ReturnCompletedAt: now, UpdatedAt: now });
    const file = makePdf_(id, 'RETURN');
    update_('Transactions', t._row, { ReturnPdfUrl: file.getUrl() });
    notifyComplete_(id, 'RETURN', file);
  } else {
    update_('Transactions', t._row, { UpdatedAt: now });
  }
  writeJson_(id);
  const nt = readAll_('Transactions').find(function (x) { return x.TxnID === id; });
  return { TxnID: id, RequisitionNo: nt.RequisitionNo, Status: nt.Status, FolderUrl: nt.FolderUrl, HandoverPdfUrl: nt.HandoverPdfUrl, ReturnPdfUrl: nt.ReturnPdfUrl };
}

function apprOf_(t) {
  try { const a = JSON.parse(t.ApproversJson || '[]'); if (a.length) return a; } catch (e) { }
  return t.ApproverName ? [{ name: t.ApproverName, title: t.ApproverTitle, email: t.ApproverEmail }] : [];
}
function notifyComplete_(id, stage, file) {
  if ((setting_('NOTIFY_ON_COMPLETE') || 'yes') !== 'yes') return;
  const t = readAll_('Transactions').find(function (x) { return x.TxnID === id; });
  const to = stage === 'HANDOVER' ? [t.RecipientEmail, t.DeliveredByEmail, t.RequesterEmail, t.ApproverEmail].concat(apprOf_(t).map(function (a) { return a.email; })) : [t.ReturnedByEmail || t.RecipientEmail, t.ReceivedBackByEmail];
  const list = to.map(lc_).filter(function (e, i, a) { return e && isDomain_(e) && a.indexOf(e) === i; });
  if (!list.length) return;
  const what = stage === 'HANDOVER' ? 'محضر تسليم العهدة' : 'محضر إرجاع العهدة وإخلائها';
  try {
    sendMail_(list.join(','), what + ' — ' + id, mailWrap_(what,
      '<p>اكتملت التواقيع الإلكترونية على ' + what + ' رقم <b>' + esc_(id) + '</b>.</p><p>مرفق نسخة PDF من المحضر.</p>'),
      [file.getBlob()]);
  } catch (e) { console.warn(e); }
}

/* ============================ Return ============================ */
function startReturn(p) {
  const me = needPerm_('return');
  p = p || {};
  const t = readAll_('Transactions').find(function (x) { return x.TxnID === p.txnId; });
  if (!t) throw new Error('المعاملة غير موجودة');
  if (t.Status !== 'ISSUED') throw new Error('لا يمكن بدء الإرجاع — حالة المعاملة: ' + (STATUS_AR[t.Status] || t.Status));
  const rt = p.returner || {}, rc = p.receiver || {}, sg = p.signatures || {};
  if (!p.returnDate) throw new Error('تاريخ الإرجاع مطلوب');
  if (!rt.name) throw new Error('اسم المُعيد مطلوب');
  if (!rc.name) throw new Error('اسم المُستلِم عند الإرجاع مطلوب');
  checkSig_(sg.RETURNER, rt.email, ROLE_AR.RETURNER, me);
  checkSig_(sg.RECEIVER, rc.email, ROLE_AR.RECEIVER, me);
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const now = nowIso_();
    update_('Transactions', t._row, {
      Status: 'PENDING_RETURN', ReturnDate: p.returnDate, ReturnedByName: rt.name, ReturnedByEmail: lc_(rt.email),
      ReceivedBackByName: rc.name, ReceivedBackByEmail: lc_(rc.email), AccessoriesComplete: p.accessoriesComplete,
      ReturnNotes: p.notes, ReturnStartedBy: me.email, UpdatedAt: now
    });
    const cond = p.devices || {};
    readAll_('Devices').filter(function (d) { return d.TxnID === t.TxnID; }).forEach(function (d) {
      const c = cond[String(d.LineNo)] || {};
      update_('Devices', d._row, { ReturnCondition: c.condition || '', ReturnNotes: c.notes || '' });
    });
    addSigners_(t.TxnID, 'RETURN', [
      { role: 'RETURNER', name: rt.name, email: rt.email, sig: sg.RETURNER },
      { role: 'RECEIVER', name: rc.name, email: rc.email, sig: sg.RECEIVER }
    ], DriveApp.getFolderById(t.FolderId), me);
  } finally { lock.releaseLock(); }
  return afterSign_(t.TxnID);
}

/* ============================ Documents ============================ */
function makePdf_(id, stage) {
  const f = getTxnFull_(id, true);
  const html = docHtml_(f, stage, true);
  const name = id + (stage === 'HANDOVER' ? '_محضر_تسليم' : '_محضر_إرجاع') + '.pdf';
  const pdf = Utilities.newBlob(html, 'text/html', id + '.html').getAs('application/pdf').setName(name);
  const folder = DriveApp.getFolderById(f.txn.FolderId);
  const old = folder.getFilesByName(name);
  while (old.hasNext()) old.next().setTrashed(true);
  return folder.createFile(pdf);
}

function writeJson_(id) {
  const f = getTxnFull_(id, false);
  const data = JSON.stringify({
    appVersion: APP_VERSION, exportedAt: nowIso_(), transaction: strip_(f.txn),
    devices: f.devices.map(strip_), signatures: f.sigs.map(strip_)
  }, null, 2);
  const folder = DriveApp.getFolderById(f.txn.FolderId);
  if (f.txn.JsonFileId) {
    try { DriveApp.getFileById(f.txn.JsonFileId).setContent(data); return; } catch (e) { }
  }
  const file = folder.createFile(id + '.json', data, 'application/json');
  update_('Transactions', f.txn._row, { JsonFileId: file.getId() });
}

function logos_(embed) {
  if (!embed) return CONFIG.LOGOS;
  if (typeof LOGOS_EMBED !== 'undefined') return LOGOS_EMBED;   // embedded official logos (Logos.gs) — no network needed
  const cache = CacheService.getScriptCache();
  const out = {};
  Object.keys(CONFIG.LOGOS).forEach(function (k) {
    const key = 'logo_' + k;
    let v = cache.get(key);
    if (!v) {
      try {
        const res = UrlFetchApp.fetch(CONFIG.LOGOS[k], { muteHttpExceptions: true });
        if (res.getResponseCode() === 200) {
          v = 'data:image/png;base64,' + Utilities.base64Encode(res.getBlob().getBytes());
          if (v.length < 95000) cache.put(key, v, 21600);
        }
      } catch (e) { }
    }
    out[k] = v || '';
  });
  return out;
}

function docHtml_(f, stage, forPdf) {
  const t = f.txn, L = logos_(forPdf), ret = stage === 'RETURN';
  const S = function (role) { return f.sigs.find(function (s) { return s.Role === role; }); };
  const idOf = function (role) { return { DELIVERER: t.DeliveredByEmpID, RECIPIENT: t.RecipientEmployeeID, RETURNER: t.RecipientEmployeeID, REQUESTER: t.RequesterEmpID }[role] || ''; };
  const sigBox = function (role) {
    const s = S(role);
    if (!s) return '<td class="sg"><div class="sr">' + roleAr_(role) + '</div><div class="pend">—</div></td>';
    let mark;
    if (s.Status === 'SIGNED') mark = (f.display === 'image' && s.dataUrl) ? '<img class="si" src="' + s.dataUrl + '">' : '<div class="stamp">✔ موقَّع إلكترونياً</div>';
    else mark = '<div class="pend">بانتظار التوقيع</div>';
    return '<td class="sg"><div class="sr">' + roleAr_(role) + '</div>' + mark +
      '<div class="sn">' + esc_(s.SignerName) + (idOf(role) ? ' — <span class="en">ID: ' + esc_(idOf(role)) + '</span>' : '') + '</div><div class="sm">' + esc_(s.SignerEmail || '') + '</div>' +
      (s.SignedAt ? '<div class="sm">' + fmtDT_(s.SignedAt) + ' · ' + (METHOD_AR[s.Method] || '') + '</div>' : '') +
      (s.Hash ? '<div class="hash">SHA-256: ' + s.Hash.slice(0, 16) + '…</div>' : '') + '</td>';
  };
  // signature cells in compact rows of up to 4 (one row for the usual 3–4 signers)
  const sigRows = function (cells) {
    const per = Math.min(4, Math.max(2, cells.length)), out = [];
    for (let i = 0; i < cells.length; i += per) {
      const row = cells.slice(i, i + per);
      while (row.length < per) row.push('<td class="sg" style="border:0"></td>');
      out.push('<tr>' + row.join('') + '</tr>');
    }
    return '<table class="sgs">' + out.join('') + '</table>';
  };
  const kv = function (pairs) {
    return '<table class="kv">' + pairs.map(function (p) {
      return '<tr><th>' + p[0] + '</th><td>' + esc_(p[1]) + '</td><th>' + p[2] + '</th><td>' + esc_(p[3]) + '</td></tr>';
    }).join('') + '</table>';
  };
  const devRows = f.devices.map(function (d, i) {
    const desc = [d.DeviceType, [d.Brand, d.Model].filter(Boolean).join(' / ')].filter(Boolean).join(' — ') + (d.Accessories ? '<br><small>ملحقات: ' + esc_(d.Accessories) + '</small>' : '');
    return '<tr><td>' + (i + 1) + '</td><td class="en">' + esc_(d.ItemCode) + '</td><td style="text-align:right">' + desc +
      '</td><td class="en">' + esc_(d.SerialNumber) + '</td><td class="en">' + esc_(d.AssetTag) + '</td><td>' + esc_(d.Unit) +
      '</td><td>' + esc_(d.QtyRequested || 1) + '</td><td>' + esc_(d.QtyIssued || d.QtyRequested || 1) + '</td><td>' + esc_(d.ConditionOut) + '</td><td>' + esc_(d.Remarks) + '</td>' +
      (ret ? '<td>' + esc_(d.ReturnCondition) + (d.ReturnNotes ? '<br><small>' + esc_(d.ReturnNotes) + '</small>' : '') + '</td>' : '') + '</tr>';
  }).join('');
  const logo = function (src, cls) { return src ? '<img class="' + cls + '" src="' + src + '" onerror="this.style.visibility=\'hidden\'">' : '<span></span>'; };
  const fonts = forPdf ? '' : '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap">';
  const statusTxt = STATUS_AR[t.Status] || t.Status;
  return '<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8">' + fonts + '<style>' +
    '@page{size:A4;margin:10mm 10mm}body{font-family:Cairo,Tahoma,Arial,sans-serif;color:#241436;font-size:10.5px;margin:0;padding:0}' +
    '.top{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #501e8c;padding-bottom:4px}' +
    '.top img{height:34px}.ttl{text-align:center;margin:5px 0 2px}.ttl h1{font-size:15.5px;margin:0;color:#000;font-weight:700}' +
    '.ttl .en{font-size:11px;color:#000;font-weight:700}.meta{display:flex;justify-content:space-between;border:1px solid #ddd3ec;padding:3px 8px;border-radius:4px;margin:4px 0;font-size:10px;color:#000;font-weight:700}.meta b{color:#0a6eaa}' +
    'h2{font-size:11.5px;color:#000;font-weight:700;background:none;border-bottom:1.5px solid #501e8c;padding:0 2px 2px;margin:7px 0 3px}h2.r{border-bottom-color:#0a6eaa}' +
    'table{width:100%;border-collapse:collapse}.kv th{width:16%;text-align:right;font-weight:700;color:#000}.kv td{color:#0a6eaa;font-weight:600}.kv th,.kv td{border:1px solid #c9bde0;padding:2px 5px;line-height:1.35}' +
    '.dv th{color:#000;font-weight:700;border-bottom:2px solid #501e8c}.dv td{color:#0a6eaa;font-weight:600}.dv td small{color:#0a6eaa}.dv th,.dv td{border:1px solid #c9bde0;padding:2px 3px;text-align:center;line-height:1.3}.dv th{font-size:9.5px}.en{direction:ltr;unicode-bidi:isolate}' +
    '.ack{border:1px dashed #501e8c;padding:3px 7px;margin-top:4px;line-height:1.5;color:#000;font-size:9.8px}.ack b{color:#000;font-weight:700}' +
    '.sgs{margin-top:3px;table-layout:fixed;page-break-inside:avoid}.sg{border:1px solid #c9bde0;vertical-align:top;text-align:center;padding:3px 3px 2px;height:92px}' +
    '.sr{font-weight:700;color:#000;font-size:9.5px;line-height:1.3}.si{max-height:40px;max-width:150px;margin:2px auto;display:block}.sn{font-weight:700;color:#0a6eaa;font-size:9.8px;line-height:1.3}.sm{color:#0a6eaa;font-size:8.3px;line-height:1.3;word-break:break-all}' +
    '.hash{font-family:monospace;font-size:7.3px;color:#8a7aa0;direction:ltr}.pend{color:#b26b00;margin:12px 0;font-weight:600}' +
    '.stamp{display:inline-block;border:1.5px solid #0a6eaa;color:#0a6eaa;padding:3px 8px;border-radius:4px;margin:6px 0;font-weight:700;font-size:9.5px}' +
    '.foot{margin-top:6px;border-top:1px solid #ddd3ec;padding-top:3px;font-size:8.3px;color:#6b5a80;display:flex;justify-content:space-between;align-items:center}' +
    '.page{display:flex;flex-direction:column;justify-content:space-between;min-height:274mm}.sec{page-break-inside:avoid}' +
    'body:not(.ret){font-size:12px}body:not(.ret) .top img{height:42px}body:not(.ret) .ttl h1{font-size:19px}body:not(.ret) .ttl .en{font-size:11.5px}' +
    'body:not(.ret) .meta{font-size:11.5px;padding:6px 10px}body:not(.ret) h2{font-size:13.5px;margin:6px 0 5px;padding-bottom:3px}' +
    'body:not(.ret) .kv th,body:not(.ret) .kv td{padding:5px 7px;line-height:1.5}body:not(.ret) .dv th,body:not(.ret) .dv td{padding:5px 4px}body:not(.ret) .dv th{font-size:10.5px}' +
    'body:not(.ret) .ack{font-size:11px;padding:7px 10px;line-height:1.8}body:not(.ret) .sg{height:150px;padding:6px 4px}body:not(.ret) .si{max-height:62px;max-width:170px;margin:8px auto}' +
    'body:not(.ret) .sr{font-size:11px}body:not(.ret) .sn{font-size:11.5px}body:not(.ret) .sm{font-size:9.5px}body:not(.ret) .hash{font-size:8px}body:not(.ret) .pend{margin:30px 0}body:not(.ret) .stamp{margin:16px 0;font-size:11px;padding:5px 10px}' +
    'body:not(.ret) .foot{font-size:9.5px}' +
    '.ret .sg{height:74px}.ret .si{max-height:30px}.ret .pend{margin:8px 0}.ret h2{margin:5px 0 2px}' +
    '</style></head><body' + (ret ? ' class="ret"' : '') + '><div class="page"><div class="sec">' +
    '<div class="top">' + logo(L.sru, 'l1') + '<div style="text-align:center;font-size:10.5px;color:#000;font-weight:700">الإدارة التنفيذية للاتصالات وتقنية المعلومات<br>مركز عمليات تقنية المعلومات (ITOC)</div>' + logo(L.ictd, 'l2') + '</div>' +
    '<div class="ttl"><h1>' + (ret ? 'محضر إرجاع عهدة أجهزة وإخلاء طرف' : 'طلب صرف مواد ومحضر تسليم عهدة أجهزة') + '</h1><div class="en">' + (ret ? 'Device Return & Custody Clearance Record' : 'Materials Issue Requisition & Device Handover Record') + ' · ' + FORM_REF + '</div></div>' +
    '<div class="meta"><span>رقم المعاملة: <b class="en">' + esc_(t.TxnID) + '</b></span>' + (t.RequisitionNo ? '<span>رقم طلب الصرف: <b class="en">' + esc_(t.RequisitionNo) + '</b></span>' : '') + '<span>الحالة: <b>' + statusTxt + '</b></span><span>تاريخ الإنشاء: ' + fmtDT_(t.CreatedAt) + '</span></div>' +
    '</div><div class="sec"><h2>أولاً: بيانات المستلم</h2>' + kv([
      ['الاسم', t.RecipientName, 'الرقم الوظيفي', t.RecipientEmployeeID],
      ['الإدارة / الجهة — Div/Dept', t.RecipientDept, 'الرقم الداخلي (التحويلة)', t.RecipientExtension],
      ['المسمى الوظيفي', t.RecipientJobTitle, 'مقدم الطلب — Requester', t.RequesterIsRecipient === 'FALSE' ? t.RequesterName : 'المستلم نفسه'],
      ['البريد الجامعي', t.RecipientEmail, 'الجوال', t.RecipientMobile]]) +
    '</div><div class="sec"><h2>ثانياً: بيانات التسليم</h2>' + kv([
      ['تاريخ التسليم', d10_(t.HandoverDate), 'نوع العهدة', t.HandoverType],
      ['الإرجاع المتوقع', d10_(t.ExpectedReturnDate) || '—', 'الغرض', t.Purpose],
      ['المُسلِّم — Issued By', t.DeliveredByName + (t.DeliveredByEmpID ? ' (' + t.DeliveredByEmpID + ')' : ''), 'المعتمِد — Approval', t.ApprovalRequired === 'FALSE' ? 'غير مطلوب' : apprOf_(t).map(function (a) { return [a.name, a.title].filter(Boolean).join(' — '); }).join(' · ')],
    ].concat(t.HandoverNotes ? [['ملاحظات', t.HandoverNotes, '', '']] : [])) +
    '</div><div class="sec"><h2>ثالثاً: الأصناف / الأجهزة المصروفة</h2><table class="dv"><tr><th>S.No</th><th>رمز الصنف<br>Item Code</th><th>الوصف<br>Description</th><th>الرقم التسلسلي</th><th>رقم الأصل</th><th>الوحدة<br>Unit</th><th>المطلوب<br>Qty Req</th><th>المصروف<br>Qty Issued</th><th>الحالة</th><th>ملاحظات<br>Remarks</th>' + (ret ? '<th>عند الإرجاع</th>' : '') + '</tr>' + devRows + '</table>' +
    '<div class="sm" style="margin-top:3px">*** رمز الصنف والوصف وفق الملف الرئيسي للنظام (System Master File) إن وجد.</div>' +
    '<div class="ack"><b>إقرار المستلم:</b> أقرّ أنا الموقّع أدناه باستلام الأجهزة الموضحة أعلاه بالحالة المدونة، وأتعهد بالمحافظة عليها واستخدامها للأغراض الرسمية فقط، وعدم التصرف فيها أو نقلها للغير، وإبلاغ تقنية المعلومات فوراً عن أي عطل أو فقدان، وإعادتها عند انتهاء الغرض أو عند طلبها أو عند انتهاء العلاقة الوظيفية.</div>' +
    '</div><div class="sec"><h2>توقيعات الطلب والاعتماد والتسليم</h2>' +
    (function () {
      const apr = f.sigs.filter(function (s) { return /^APPROVER(_\d+)?$/.test(s.Role); }).map(function (s) { return s.Role; })
        .sort(function (a, b) { return (Number((a.split('_')[1]) || 1)) - (Number((b.split('_')[1]) || 1)); });
      const roles = ['RECIPIENT', 'DELIVERER'].concat(apr, S('REQUESTER') ? ['REQUESTER'] : []);   // right → left
      return sigRows(roles.map(function (r) { return sigBox(r); }));
    })() +
    '</div>' + (ret ? '<div class="sec"><h2 class="r">رابعاً: بيانات الإرجاع</h2>' + kv([
      ['تاريخ الإرجاع', d10_(t.ReturnDate), 'اكتمال الملحقات', t.AccessoriesComplete],
      ['المُعيد', t.ReturnedByName, 'المُستلِم (تقنية المعلومات)', t.ReceivedBackByName],
      ['ملاحظات الإرجاع', t.ReturnNotes, 'اكتمل في', fmtDT_(t.ReturnCompletedAt) || '—']]) +
      '<div class="ack"><b>إخلاء العهدة:</b> تمت إعادة الأجهزة الموضحة أعلاه وفحصها، وتُخلى عهدة المستلم منها وفق الحالة المدونة عند الإرجاع، وتبقى أي ملاحظات مدونة محل متابعة.</div>' +
      '</div><div class="sec"><h2 class="r">توقيعات الإرجاع</h2>' + sigRows([sigBox('RETURNER'), sigBox('RECEIVER')]) + '</div>' : '') +
    '<div class="foot sec">' + (L.itoc ? '<img src="' + L.itoc + '" style="height:26px" onerror="this.style.display=\'none\'">' : '') + '<span>' + CONFIG.APP_TITLE + ' · v' + APP_VERSION + ' · ' + FORM_REF + '</span><span>وثيقة إلكترونية — التواقيع موثقة بالحساب الجامعي والختم الزمني وبصمة SHA-256</span></div>' +
    '</div></body></html>';
}

/* ============================ Saved signatures ("توقيعي") ============================ */
function savedFolder_() {
  const root = DriveApp.getFolderById(CONFIG.ROOT_FOLDER_ID);
  const it = root.getFoldersByName('SavedSignatures - التواقيع المحفوظة');
  return it.hasNext() ? it.next() : root.createFolder('SavedSignatures - التواقيع المحفوظة');
}
function savedSigFileId_(email) {
  const r = readAll_('SavedSignatures').find(function (x) { return lc_(x.Email) === email; });
  return r && r.FileId ? r.FileId : '';
}
function savedSigDataUrl_(email) {
  const id = savedSigFileId_(email);
  if (!id) return '';
  try { return 'data:image/png;base64,' + Utilities.base64Encode(DriveApp.getFileById(id).getBlob().getBytes()); } catch (e) { return ''; }
}
function saveMySignature(dataUrl) {
  const email = currentEmail_();
  if (!email || !isDomain_(email)) throw new Error('غير مصرح');
  if (!/^data:image\/png;base64,/.test(dataUrl || '')) throw new Error('التوقيع غير صالح');
  if (dataUrl.length > 2800000) throw new Error('حجم صورة التوقيع كبير — استخدم صورة أصغر');
  const file = savedFolder_().createFile(blobFromDataUrl_(dataUrl).setName(email + '.png'));
  const r = readAll_('SavedSignatures').find(function (x) { return lc_(x.Email) === email; });
  if (r) {
    try { DriveApp.getFileById(r.FileId).setTrashed(true); } catch (e) { }
    update_('SavedSignatures', r._row, { FileId: file.getId(), UpdatedAt: nowIso_() });
  } else append_('SavedSignatures', { Email: email, Name: nameOf_(email), FileId: file.getId(), UpdatedAt: nowIso_() });
  return savedSigDataUrl_(email);
}
/** Available to every @sr.edu.sa account (no platform role needed). */
function getMySignature() {
  const email = currentEmail_();
  if (!email || !isDomain_(email)) throw new Error('غير مصرح');
  return { email: email, saved: savedSigDataUrl_(email) };
}
function mySigUrl_() { return ScriptApp.getService().getUrl() + '?page=mysig'; }
function deleteMySignature() {
  const email = currentEmail_();
  const r = readAll_('SavedSignatures').find(function (x) { return lc_(x.Email) === email; });
  if (r) {
    try { DriveApp.getFileById(r.FileId).setTrashed(true); } catch (e) { }
    sh_('SavedSignatures').deleteRow(r._row);
  }
  return true;
}

/* ============================ Admin ============================ */
function getAdminData() {
  needPerm_('settings');
  return {
    settings: readAll_('Settings').map(strip_), lists: getLists_(),
    log: readAll_('AccessLog').slice(-200).reverse().map(strip_)
  };
}

/* ---------- User control panel (لوحة المستخدمين والصلاحيات) ---------- */
function getUsersPanel() {
  needPerm_('users');
  const last = {};
  readAll_('AccessLog').forEach(function (l) { const e = lc_(l.Email); if (!last[e] || String(l.Timestamp) > last[e]) last[e] = String(l.Timestamp); });
  const users = readAll_('Users').map(function (u) {
    const e = lc_(u.Email);
    return {
      Email: e, Name: u.Name, Role: u.Role || 'Viewer', Active: isActive_(u), Department: u.Department,
      Permissions: permsOf_(e), AddedAt: u.AddedAt, UpdatedAt: u.UpdatedAt, UpdatedBy: u.UpdatedBy, LastLogin: last[e] || '', Owner: e === CONFIG.OWNER
    };
  });
  const requests = readAll_('AccessRequests').map(strip_).reverse();
  return { users: users, requests: requests, perms: PERMS, rolePerms: ROLE_PERMS, roleLabels: ROLE_LABELS, owner: CONFIG.OWNER };
}

function saveUser(u) {
  const me = needPerm_('users');
  const email = lc_(u.Email);
  if (!isDomain_(email)) throw new Error('البريد يجب أن يكون @' + CONFIG.DOMAIN);
  if (!ROLE_LABELS[u.Role]) throw new Error('دور غير صحيح');
  let perms = '';
  if (u.Role === 'Custom') {
    perms = (u.Permissions || []).filter(function (p) { return PERMS[p]; });
    if (perms.indexOf('view') < 0) perms.unshift('view');
    perms = perms.join(',');
  }
  if (email === me.email && (u.Active === false || (u.Role === 'Custom' ? perms.split(',') : ROLE_PERMS[u.Role]).indexOf('users') < 0) && email !== CONFIG.OWNER) {
    throw new Error('لا يمكنك إزالة صلاحية إدارة المستخدمين عن حسابك أو تعطيله');
  }
  const r = userRec_(email);
  const rec = {
    Email: email, Name: u.Name || (r && r.Name) || '', Role: u.Role, Active: u.Active === false ? 'FALSE' : 'TRUE',
    Permissions: perms, Department: u.Department || (r && r.Department) || '', UpdatedAt: nowIso_(), UpdatedBy: me.email
  };
  if (r) update_('Users', r._row, rec); else append_('Users', Object.assign(rec, { AddedAt: nowIso_() }));
  return getUsersPanel();
}

function setUserActive(email, active) {
  const me = needPerm_('users');
  email = lc_(email);
  if (email === CONFIG.OWNER) throw new Error('لا يمكن تعطيل مالك المنصة');
  if (email === me.email) throw new Error('لا يمكنك تعطيل حسابك');
  const r = userRec_(email);
  if (!r) throw new Error('المستخدم غير موجود');
  update_('Users', r._row, { Active: active ? 'TRUE' : 'FALSE', UpdatedAt: nowIso_(), UpdatedBy: me.email });
  return getUsersPanel();
}

function removeUser(email) {
  const me = needPerm_('users');
  email = lc_(email);
  if (email === CONFIG.OWNER) throw new Error('لا يمكن حذف مالك المنصة');
  if (email === me.email) throw new Error('لا يمكنك حذف حسابك');
  const r = userRec_(email);
  if (r) sh_('Users').deleteRow(r._row);
  return getUsersPanel();
}

function decideAccessRequest(email, approve, role, permissions) {
  const me = needPerm_('users');
  email = lc_(email);
  const req = readAll_('AccessRequests').find(function (r) { return lc_(r.Email) === email && r.Status === 'PENDING'; });
  if (!req) throw new Error('لا يوجد طلب معلّق لهذا الحساب');
  if (approve) saveUser({ Email: email, Name: '', Role: role || 'Viewer', Permissions: permissions || [], Active: true });
  update_('AccessRequests', req._row, { Status: approve ? 'APPROVED' : 'REJECTED', Role: approve ? (role || 'Viewer') : '', DecidedBy: me.email, DecidedAt: nowIso_() });
  try {
    sendMail_(email, (approve ? 'تم منحك صلاحية — ' : 'بخصوص طلب الصلاحية — ') + CONFIG.APP_TITLE,
      mailWrap_(approve ? 'تم اعتماد طلب الصلاحية' : 'تعذر اعتماد طلب الصلاحية',
        approve ? '<p>تم منحك صلاحية <b>' + esc_(ROLE_LABELS[role || 'Viewer']) + '</b> في المنصة.</p><p><a href="' + ScriptApp.getService().getUrl() + '">الدخول إلى المنصة</a></p>'
          : '<p>نعتذر، لم يتم اعتماد طلب الصلاحية حالياً. للاستفسار: ' + CONFIG.SUPPORT_EMAIL + '</p>'));
  } catch (e) { }
  return getUsersPanel();
}
function saveSetting(key, value) {
  needPerm_('settings');
  const r = readAll_('Settings').find(function (x) { return x.Key === key; });
  if (r) update_('Settings', r._row, { Value: value }); else append_('Settings', { Key: key, Value: value });
  _settings = null;
  return settingsObj_();
}
function saveList(name, values) {
  needPerm_('settings');
  const col = HEAD.Lists.indexOf(name) + 1;
  if (col < 1) throw new Error('قائمة غير معروفة');
  const sh = sh_('Lists');
  const max = Math.max(sh.getLastRow(), 2);
  sh.getRange(2, col, max - 1, 1).clearContent();
  const vals = (values || []).map(function (v) { return String(v).trim(); }).filter(Boolean);
  if (vals.length) sh.getRange(2, col, vals.length, 1).setValues(vals.map(function (v) { return [v]; }));
  return getLists_();
}
function cancelTransaction(id, reason) {
  const me = needPerm_('cancel');
  const t = readAll_('Transactions').find(function (x) { return x.TxnID === id; });
  if (!t) throw new Error('المعاملة غير موجودة');
  if (t.Status === 'RETURNED') throw new Error('لا يمكن إلغاء معاملة مكتملة');
  update_('Transactions', t._row, { Status: 'CANCELLED', CancelledReason: (reason || '') + ' — ' + me.email, UpdatedAt: nowIso_() });
  readAll_('Signatures').filter(function (s) { return s.TxnID === id && s.Status === 'PENDING'; })
    .forEach(function (s) { update_('Signatures', s._row, { Status: 'VOID', Token: '' }); });
  writeJson_(id);
  return true;
}
function regeneratePdf(id) {
  needPerm_('cancel');
  const t = readAll_('Transactions').find(function (x) { return x.TxnID === id; });
  const stage = stageOf_(t);
  const file = makePdf_(id, stage);
  update_('Transactions', t._row, stage === 'HANDOVER' ? { HandoverPdfUrl: file.getUrl() } : { ReturnPdfUrl: file.getUrl() });
  return file.getUrl();
}

/* ============================ Mail ============================ */
function mailWrap_(title, inner) {
  return '<div dir="rtl" style="font-family:Tahoma,Arial;max-width:620px;margin:auto;border:1px solid #e3dcef;border-radius:6px;overflow:hidden">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fff;border-bottom:1px solid #e3dcef"><tr>' +
    '<td style="padding:10px 16px;text-align:right"><img src="' + CONFIG.LOGOS.sru + '" alt="جامعة سليمان الراجحي" height="36" style="height:36px;display:inline-block"></td>' +
    '<td style="padding:10px 16px;text-align:left"><img src="' + CONFIG.LOGOS.ictd + '" alt="ICTD" height="36" style="height:36px;display:inline-block"></td></tr></table>' +
    '<div style="background:linear-gradient(110deg,#501e8c,#4a1f8a,#2b3f9e);color:#fff;padding:16px 20px"><div style="font-size:12px;opacity:.85">جامعة سليمان الراجحي · تقنية المعلومات · ITOC</div>' +
    '<div style="font-size:18px;font-weight:bold;margin-top:4px">' + esc_(title) + '</div></div>' +
    '<div style="padding:18px 20px;color:#241436;line-height:1.9">' + inner + '</div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#3a1464"><tr>' +
    '<td style="color:#d9cfee;font-size:11px;padding:10px 20px;text-align:right">' + CONFIG.APP_TITLE + ' · v' + APP_VERSION + ' · للدعم: ' + CONFIG.SUPPORT_EMAIL + '</td>' +
    '<td style="padding:8px 16px;text-align:left"><a href="' + CONFIG.FORMS_HUB + '"><img src="' + CONFIG.LOGOS.itoc + '" alt="ITOC" height="30" style="height:30px;background:#fff;border-radius:4px;padding:3px 6px"></a></td></tr></table></div>';
}
function sendMail_(to, subject, html, attachments) {
  const opts = { htmlBody: html, name: CONFIG.SENDER_NAME, attachments: attachments || [] };
  try {
    GmailApp.sendEmail(to, subject, 'يرجى عرض الرسالة بتنسيق HTML', Object.assign({ from: CONFIG.SENDER_ALIAS }, opts));
  } catch (e) {
    MailApp.sendEmail(Object.assign({ to: to, subject: subject }, opts));
  }
}
