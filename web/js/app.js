const translations = {
  fa: {
    subtitle:"مرکز امنیت هوشمند اندروید",
    independent:"محافظت مستقل دستگاه",
    welcome:"امنیت، تحت کنترل شما",
    description:"ابزارهای بررسی و ارزیابی امنیت دستگاه",
    ready:"آماده",
    tools:"ابزارهای امنیتی",
    scanner:"اسکن فایل‌ها",
    scannerDesc:"بررسی فایل‌های انتخابی",
    apps:"امنیت برنامه‌ها",
    appsDesc:"ارزیابی برنامه‌های نصب‌شده",
    links:"محافظت از لینک‌ها",
    linksDesc:"بررسی نشانی‌های مشکوک",
    privacy:"حریم خصوصی",
    privacyDesc:"بررسی مجوزها و دسترسی‌ها",
    network:"امنیت شبکه",
    networkDesc:"بررسی وضعیت اتصال",
    reports:"گزارش‌ها",
    reportsDesc:"سوابق بررسی امنیتی",
    about:"درباره سازنده",
    aboutDesc:"اطلاعات سازنده و راه‌های ارتباطی",
    navHome:"خانه",
    creator:"سازنده و توسعه‌دهنده",
    contactEmail:"ایمیل تماس",
    contactPhone:"شماره تماس",
    back:"بازگشت",
    notice:"رابط کاربری آماده است؛ موتورهای بررسی امنیتی هنوز در حال توسعه هستند.",
    footer:"امنیت مستقل، کنترل هوشمند",

    deviceTitle:"وضعیت مرکز امنیت",
    developing:"در حال توسعه",
    engineTitle:"موتورهای امنیتی هنوز فعال نیستند",
    engineDescription:"برای شروع بررسی واقعی، ابتدا موتورهای اسکن باید تکمیل شوند.",
    scanButton:"ورود به بخش اسکن",
    lastCheck:"آخرین بررسی",
    notChecked:"هنوز انجام نشده",
    engineStatus:"وضعیت موتور",
    recentActivity:"فعالیت‌های اخیر",
    noActivity:"هنوز فعالیت امنیتی ثبت نشده است.",

    descriptions:{
      scanner:"در این بخش اسکن فایل‌های انتخاب‌شده پیاده‌سازی خواهد شد.",
      apps:"فهرست برنامه‌های نصب‌شده، نام، شناسه بسته و آیکون آن‌ها.",
      links:"در این بخش امکان بررسی نشانی‌های اینترنتی مشکوک فراهم می‌شود.",
      privacy:"در این بخش دسترسی‌ها و تنظیمات حریم خصوصی ارزیابی خواهند شد.",
      network:"در این بخش وضعیت اتصال و تنظیمات امنیت شبکه بررسی می‌شود.",
      reports:"گزارش‌ها و تاریخچه بررسی‌ها در این بخش نمایش داده خواهند شد.",
      about:"اطلاعات توسعه‌دهنده و راه‌های تماس با سازنده برنامه."
    }
  },

  en: {
    subtitle:"Android Smart Security Center",
    independent:"INDEPENDENT DEVICE SECURITY",
    welcome:"Security under your control",
    description:"Tools to inspect and assess device security",
    ready:"READY",
    tools:"SECURITY TOOLS",
    scanner:"File Scanner",
    scannerDesc:"Inspect selected files",
    apps:"App Security",
    appsDesc:"Review installed applications",
    links:"Link Protection",
    linksDesc:"Check suspicious addresses",
    privacy:"Privacy Audit",
    privacyDesc:"Review permissions and access",
    network:"Network Security",
    networkDesc:"Inspect connection status",
    reports:"Security Reports",
    reportsDesc:"Security inspection history",
    about:"About the Developer",
    aboutDesc:"Developer information and contact details",
    navHome:"Home",
    creator:"Developer",
    contactEmail:"Contact email",
    contactPhone:"Phone number",
    back:"Back",
    notice:"The interface is ready; security inspection engines are still under development.",
    footer:"Independent security, intelligent control",

    deviceTitle:"Security Center Status",
    developing:"In development",
    engineTitle:"Security engines are not active yet",
    engineDescription:"The scanning engines must be completed before real inspections can begin.",
    scanButton:"Open File Scanner",
    lastCheck:"Last inspection",
    notChecked:"Not performed yet",
    engineStatus:"Engine status",
    recentActivity:"Recent Activity",
    noActivity:"No security activity has been recorded yet.",

    descriptions:{
      scanner:"Selected-file scanning will be implemented here.",
      apps:"View installed applications, their names, package IDs and icons.",
      links:"Suspicious web addresses can be checked here.",
      privacy:"Privacy settings and permissions will be assessed here.",
      network:"Network connection and security settings will be inspected here.",
      reports:"Security reports and inspection history will appear here.",
      about:"Developer information and ways to contact the SPIDER Antivirus creator."
    }
  }
};

let language = "fa";

const $ = id => document.getElementById(id);

const SECURITY_REPORTS_KEY = "SECURITY_PI_REPORTS_V1";
const SECURITY_REPORTS_LIMIT = 300;

const SECURITY_REPORT_TYPES = new Set([
  "file", "folder-file", "folder-summary"
]);

const SECURITY_REPORT_STATUSES = new Set([
  "error", "invalid-hash", "db-unavailable",
  "threat", "not-found", "completed", "partial"
]);

function getSecurityReports() {
  try {
    const raw = localStorage.getItem(SECURITY_REPORTS_KEY);
    if (!raw) return [];

    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];

    return data.filter(report =>
      report &&
      typeof report === "object" &&
      !Array.isArray(report) &&
      SECURITY_REPORT_TYPES.has(report.type) &&
      SECURITY_REPORT_STATUSES.has(report.status)
    ).slice(-SECURITY_REPORTS_LIMIT);
  } catch {
    return [];
  }
}

function saveSecurityReport(record) {
  try {
    if (
      !record ||
      typeof record !== "object" ||
      Array.isArray(record) ||
      !SECURITY_REPORT_TYPES.has(record.type) ||
      !SECURITY_REPORT_STATUSES.has(record.status)
    ) return false;

    const reports = getSecurityReports();
    const safeName = String(record.fileName || "")
      .replace(/\\/g, "/")
      .split("/")
      .pop()
      .slice(0, 180);

    const hash = String(record.hash || "");

    const safeCount = value => {
      const n = Number(value);
      return Number.isFinite(n)
        ? Math.min(1000000, Math.max(0, Math.floor(n)))
        : 0;
    };

    reports.push({
      timestamp: Date.now(),
      type: record.type,
      fileName: safeName,
      hash: /^[a-f0-9]{64}$/i.test(hash) ? hash.toLowerCase() : "",
      status: record.status,
      scanned: safeCount(record.scanned),
      errors: safeCount(record.errors),
      threats: safeCount(record.threats),
      notFound: safeCount(record.notFound),
      unknown: safeCount(record.unknown),
      limitReached: !!record.limitReached,
      fatalError: String(record.fatalError || "").slice(0, 200)
    });

    localStorage.setItem(
      SECURITY_REPORTS_KEY,
      JSON.stringify(reports.slice(-SECURITY_REPORTS_LIMIT))
    );
    return true;
  } catch {
    return false;
  }
}
const pageNames = {
  scanner:"scanner",
  apps:"apps",
  links:"links",
  privacy:"privacy",
  network:"network",
  reports:"reports",
  about:"about"
};

const dashboardSections = [
  ".hero",
  ".security-panel",
  ".overview",
  ".section-heading",
  "#tools",
  ".activity-panel",
  ".notice"
];

function updateDashboardText(t) {
  document.querySelector(".panel-top h2").textContent = t.deviceTitle;
  document.querySelector(".status-tag").textContent = t.developing;

  document.querySelector(".security-state strong").textContent =
    t.engineTitle;

  document.querySelector(".security-state p").textContent =
    t.engineDescription;

  document.querySelector(".scan-cta > span:nth-child(2)").textContent =
    t.scanButton;

  const overviewCards = document.querySelectorAll(".overview-card");

  overviewCards[0].querySelector("small").textContent = t.lastCheck;
  overviewCards[0].querySelector("strong").textContent = t.notChecked;

  overviewCards[1].querySelector("small").textContent = t.engineStatus;
  overviewCards[1].querySelector("strong").textContent = t.developing;

  document.querySelector(".activity-heading h3").textContent =
    t.recentActivity;

  document.querySelector(".empty-activity p").textContent =
    t.noActivity;
}

function setLanguage() {
  const t = translations[language];

  document.documentElement.lang = language;
  document.documentElement.dir = language === "fa" ? "rtl" : "ltr";

  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;

    if (t[key] !== undefined) {
      el.textContent = t[key];
    }
  });

  $("language").textContent =
    language === "fa" ? "EN" : "فارسی";

  updateDashboardText(t);

  if (!$("workspace").hidden) {
    showPage($("workspace").dataset.page);
  }
}


function renderThreatResult(element, threat, labels, unavailable = false) {
  element.replaceChildren();
  element.className = "threat-result";
  element.hidden = false;

  const heading = document.createElement("strong");
  heading.className = "threat-result-title";

  if (unavailable) {
    element.classList.add("is-unknown");
    heading.textContent = labels.dbUnavailable;
    element.appendChild(heading);
    return;
  }

  if (!threat) {
    element.classList.add("is-clean-unknown");
    heading.textContent = labels.noThreat;
    element.appendChild(heading);
    return;
  }

  element.classList.add("is-threat");
  heading.textContent = labels.threatFound;
  element.appendChild(heading);

  const fields = [
    [labels.fileTypeLabel, threat.file_type],
    [labels.firstSeenLabel, threat.first_seen],
    [labels.signatureLabel, threat.signature],
    [labels.tagsLabel, Array.isArray(threat.tags) ? threat.tags.join(", ") : ""]
  ];

  fields.forEach(([label, value]) => {
    if (!value) return;
    const row = document.createElement("p");
    const name = document.createElement("span");
    const detail = document.createElement("b");
    name.textContent = label + ": ";
    detail.textContent = value;
    row.append(name, detail);
    element.appendChild(row);
  });
}

window.SECURITYPiFolderState = window.SECURITYPiFolderState || {
  selected: false,
  running: false,
  scanned: 0,
  errors: 0,
  threats: 0,
  notFound: 0,
  unknown: 0,
  limitReached: false,
  fatalError: "",
  results: [],
  labels: null
};

function renderFolderScanItem(item, labels) {
  const container = document.getElementById("folderScanResults");
  if (!container || !labels) return;

  const card = document.createElement("div");
  card.className = "folder-scan-result";

  const name = document.createElement("p");
  name.textContent = item.fileName || labels.folderUnknown;
  card.appendChild(name);

  const result = document.createElement("div");

  if (item.error) {
    result.textContent = labels.folderFileError + ": " + item.error;
  } else if (!/^[a-f0-9]{64}$/i.test(item.hash || "")) {
    result.textContent = labels.folderHashError;
  } else {
    const db = window.SECURITY_PI_THREAT_DB;
    const validDb = db && db.hashes &&
      typeof db.hashes === "object" && !Array.isArray(db.hashes);

    if (!validDb) {
      renderThreatResult(result, null, labels, true);
    } else {
      renderThreatResult(result, db.hashes[item.hash.toLowerCase()], labels);
    }
  }

  card.appendChild(result);
  container.appendChild(card);
}

window.SECURITYPiFolderResult = function(success) {
  const state = window.SECURITYPiFolderState;
  state.selected = !!success;

  const status = document.getElementById("folderScanStatus");
  const button = document.getElementById("startFolderScan");

  if (button) button.disabled = state.running;

  if (status) {
    status.hidden = false;
    status.textContent = state.labels
      ? (success ? state.labels.folderSelected : state.labels.folderSelectFailed)
      : (success ? "پوشه با موفقیت انتخاب شد." : "انتخاب پوشه انجام نشد یا دسترسی ثبت نشد.");
  }

  if (success && button && !state.running) button.click();
};

window.SECURITYPiScanFile = function(fileName, hash, error) {
  const state = window.SECURITYPiFolderState;
  const item = { fileName: fileName || "", hash: hash || "", error: error || "" };
  state.results.push(item);

  if (!item.error) {
    if (!/^[a-f0-9]{64}$/i.test(item.hash)) {
      state.unknown++;
    } else {
      const db = window.SECURITY_PI_THREAT_DB;
      const validDb = db && db.hashes &&
        typeof db.hashes === "object" && !Array.isArray(db.hashes);

      if (!validDb) {
        state.unknown++;
      } else if (db.hashes[item.hash.toLowerCase()]) {
        state.threats++;
      } else {
        state.notFound++;
      }
    }
  }

  renderFolderScanItem(item, state.labels);

  const db = window.SECURITY_PI_THREAT_DB;
  const validDb = db && db.hashes &&
    typeof db.hashes === "object" && !Array.isArray(db.hashes);
  const reportStatus = item.error ? "error" :
    !/^[a-f0-9]{64}$/i.test(item.hash) ? "invalid-hash" :
    !validDb ? "db-unavailable" :
    db.hashes[item.hash.toLowerCase()] ? "threat" : "not-found";

  saveSecurityReport({
    type: "folder-file",
    fileName: item.fileName,
    hash: item.hash,
    status: reportStatus
  });
};

window.SECURITYPiScanProgress = function(scanned, errors, fileName) {
  const state = window.SECURITYPiFolderState;
  state.scanned = Number(scanned) || 0;
  state.errors = Number(errors) || 0;

  const progress = document.getElementById("folderScanProgress");
  if (!progress || !state.labels) return;

  progress.hidden = false;
  progress.textContent = state.labels.folderProgress + ": " + state.scanned +
    " | " + state.labels.folderErrors + ": " + state.errors +
    (fileName ? " | " + fileName : "");
};

function showFolderSuccessAnimation(status) {
  const ns = "http://www.w3.org/2000/svg";
  const wrap = document.createElement("div");
  wrap.className = "scan-success-animation";
  wrap.setAttribute("role", "img");
  wrap.setAttribute("aria-label", "Scan completed");

  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("class", "scan-success-shield");
  svg.setAttribute("aria-hidden", "true");

  const shield = document.createElementNS(ns, "path");
  shield.setAttribute("d", "M50 7 L84 20 V45 C84 68 69 84 50 94 C31 84 16 68 16 45 V20 Z");
  shield.setAttribute("pathLength", "1");
  shield.setAttribute("class", "scan-success-outline");

  const check = document.createElementNS(ns, "path");
  check.setAttribute("d", "M32 50 L44 62 L69 36");
  check.setAttribute("pathLength", "1");
  check.setAttribute("class", "scan-success-check");

  svg.append(shield, check);
  wrap.appendChild(svg);
  status.appendChild(wrap);
}

window.SECURITYPiScanComplete = function(scanned, errors, limitReached, fatalError) {
  const state = window.SECURITYPiFolderState;
  state.running = false;
  const loading = document.getElementById("folderScanLoading");
  if (loading) loading.hidden = true;
  state.scanned = Number(scanned) || 0;
  state.errors = Number(errors) || 0;
  state.limitReached = !!limitReached;
  state.fatalError = fatalError || "";

  const status = document.getElementById("folderScanStatus");
  const button = document.getElementById("startFolderScan");

  if (button) button.disabled = state.running;

  if (status && state.labels) {
    status.hidden = false;
    const partial = state.errors > 0 || state.limitReached;
    const completionLabel = state.fatalError
      ? state.labels.folderFailed
      : partial ? state.labels.folderPartial : state.labels.folderComplete;

    status.textContent = completionLabel +
      " — " + state.labels.folderProgress + ": " + state.scanned +
      " | " + state.labels.folderErrors + ": " + state.errors +
      " | " + state.labels.folderThreats + ": " + state.threats +
      " | " + state.labels.folderNotFound + ": " + state.notFound +
      " | " + state.labels.folderUnknownCount + ": " + state.unknown;

    if (state.limitReached) status.textContent += " — " + state.labels.folderLimit;
    if (state.fatalError) status.textContent += " — " + state.fatalError;

    const cleanCompletion =
      state.scanned > 0 &&
      state.errors === 0 &&
      !state.limitReached &&
      !state.fatalError &&
      state.threats === 0 &&
      state.unknown === 0;

    if (cleanCompletion) showFolderSuccessAnimation(status);
  }

  saveSecurityReport({
    type: "folder-summary",
    status: state.fatalError ? "error" :
      (state.errors > 0 || state.limitReached) ? "partial" : "completed",
    scanned: state.scanned,
    errors: state.errors,
    threats: state.threats,
    notFound: state.notFound,
    unknown: state.unknown,
    limitReached: state.limitReached,
    fatalError: state.fatalError
  });
};

function renderScanner() {
  const fa = language === "fa";

  const labels = fa ? {
    title: "انتخاب فایل برای بررسی",
    description: "یک فایل از حافظه دستگاه انتخاب کن.",
    choose: "شروع اسکن",
    empty: "هنوز فایلی انتخاب نشده است.",
    name: "نام فایل",
    type: "نوع فایل",
    size: "حجم فایل",
    hash: "محاسبه SHA-256",
    copy: "کپی هش",
    reference: "هش مرجع را وارد کن",
    compare: "مقایسه هش",
    match: "هش‌ها یکسان هستند؛ فایل با مرجع مطابقت دارد.",
    mismatch: "هش‌ها متفاوت هستند؛ فایل با مرجع مطابقت ندارد.",
    invalid: "هش مرجع باید دقیقاً ۶۴ رقم هگزادسیمال باشد.",
    calculating: "در حال محاسبه...",
    copied: "هش کپی شد.",
    unsupported: "محاسبه SHA-256 در این مرورگر پشتیبانی نمی‌شود.",
    tooLarge: "حجم فایل بیشتر از ۵۰ مگابایت است.",
    pending: "بررسی امنیتی هنوز انجام نشده است.",
    threatFound: "هش این فایل در پایگاه تهدیدهای شناخته‌شده پیدا شد.",
    noThreat: "این هش در پایگاه فعلی پیدا نشد؛ این نتیجه سالم بودن فایل را تضمین نمی‌کند.",
    dbUnavailable: "پایگاه اطلاعات تهدید در دسترس نیست یا ساختار معتبری ندارد.",
    fileTypeLabel: "نوع فایل",
    firstSeenLabel: "اولین مشاهده",
    signatureLabel: "امضای تهدید",
    tagsLabel: "برچسب‌ها",
    manualTitle: "بررسی مستقیم هش SHA-256",
    manualPlaceholder: "هش ۶۴ رقمی را وارد کن",
    manualButton: "بررسی در پایگاه تهدید",
    manualInvalid: "هش باید دقیقاً ۶۴ رقم هگزادسیمال باشد.",
    privacy: "فایل فقط برای نمایش مشخصات انتخاب شده و محتوای آن ارسال نمی‌شود.",
    folderChoose: "اسکن حافظه گوشی",
    folderStart: "اسکن حافظه گوشی",
    folderSelected: "پوشه با موفقیت انتخاب شد.",
    folderSelectFailed: "انتخاب پوشه انجام نشد یا دسترسی ثبت نشد.",
    folderNoAndroid: "انتخاب پوشه فقط در نسخه اندرویدی فعال است.",
    folderRunning: "اسکن پوشه در حال انجام است.",
    folderProgress: "فایل‌های بررسی‌شده",
    folderErrors: "خطاها",
    folderThreats: "تهدیدهای شناسایی‌شده",
    folderNotFound: "بدون تطابق در پایگاه",
    folderUnknownCount: "غیرقابل ارزیابی",
    folderPartial: "اسکن ناقص پایان یافت",
    folderFailed: "اسکن با خطا متوقف شد",
    folderComplete: "اسکن پوشه پایان یافت",
    folderLimit: "محدودیت تعداد فایل‌ها به پایان رسید.",
    folderFileError: "خطا در خواندن فایل",
    folderHashError: "هش فایل معتبر نیست.",
    folderUnknown: "فایل بدون نام"
  } : {
    title: "Select a file to inspect",
    description: "Choose a file from your device storage.",
    choose: "Start scan",
    empty: "No file selected yet.",
    name: "File name",
    type: "File type",
    size: "File size",
    hash: "Calculate SHA-256",
    copy: "Copy hash",
    reference: "Enter reference hash",
    compare: "Compare hashes",
    match: "Hashes match. The file matches the reference.",
    mismatch: "Hashes differ. The file does not match the reference.",
    invalid: "Reference hash must contain exactly 64 hexadecimal characters.",
    calculating: "Calculating...",
    copied: "Hash copied.",
    unsupported: "SHA-256 is not supported in this browser.",
    tooLarge: "File size exceeds 50 MB.",
    pending: "Security inspection has not been performed.",
    threatFound: "This file hash was found in the known-threat database.",
    noThreat: "This hash was not found in the current database; this does not guarantee the file is safe.",
    dbUnavailable: "The threat database is unavailable or invalid.",
    fileTypeLabel: "File type",
    firstSeenLabel: "First seen",
    signatureLabel: "Threat signature",
    tagsLabel: "Tags",
    manualTitle: "Direct SHA-256 lookup",
    manualPlaceholder: "Enter a 64-character hash",
    manualButton: "Check threat database",
    manualInvalid: "Hash must contain exactly 64 hexadecimal characters.",
    privacy: "The file is selected only to display its details. Its contents are not uploaded.",
    folderChoose: "Scan my storage",
    folderStart: "Scan my storage",
    folderSelected: "Folder selected successfully.",
    folderSelectFailed: "Folder selection failed or permission was not saved.",
    folderNoAndroid: "Folder selection is available in the Android app only.",
    folderRunning: "Folder scan is running.",
    folderProgress: "Files scanned",
    folderErrors: "Errors",
    folderThreats: "Detected threats",
    folderNotFound: "No database match",
    folderUnknownCount: "Unassessed",
    folderPartial: "Folder scan partially completed",
    folderFailed: "Folder scan failed",
    folderComplete: "Folder scan completed",
    folderLimit: "The file-count limit was reached.",
    folderFileError: "File read error",
    folderHashError: "Invalid file hash.",
    folderUnknown: "Unnamed file"
  };

  $("pageContent").innerHTML = `
    <div class="scanner-card">
      <h3>${labels.title}</h3>
      <p>${labels.description}</p>
      <details class="advanced-tools">
        <summary>${fa ? "ابزارهای پیشرفته" : "Advanced tools"}</summary>
        <section class="scanner-card" id="manualHashLookup">
          <h3>${labels.manualTitle}</h3>
          <input id="manualHashInput" type="text" maxlength="64" autocomplete="off" spellcheck="false" placeholder="${labels.manualPlaceholder}">
          <button id="manualHashButton" type="button">${labels.manualButton}</button>
          <p id="manualHashResult" hidden></p>
        </section>
        <input id="referenceHash" type="text" maxlength="64" autocomplete="off" spellcheck="false" placeholder="${labels.reference}">
        <button id="compareHash" type="button">${labels.compare}</button>
        <p id="compareResult" hidden></p>
      </details>
      <button id="startFolderScan" type="button">${labels.folderStart}</button>
      <p id="folderScanStatus" hidden></p>
      <div id="folderScanLoading" class="scan-loading" role="status" aria-live="polite" hidden><span class="scan-spinner" aria-hidden="true"></span><span>${labels.folderRunning}</span></div>
      <p id="folderScanProgress" hidden></p>
      <div id="folderScanResults"></div>
      <input id="scanFilePicker" type="file" hidden>
      <button id="chooseScanFile" type="button">${labels.choose}</button>
      <p id="scanFileEmpty">${labels.empty}</p>
      <div id="scanFileDetails" hidden>
        <p>${labels.name}: <strong id="scanFileName"></strong></p>
        <p>${labels.type}: <strong id="scanFileType"></strong></p>
        <p>${labels.size}: <strong id="scanFileSize"></strong></p>
        <button id="hashButton" type="button" disabled hidden>${labels.hash}</button>
        <div id="hashLoading" class="scan-loading" role="status" aria-live="polite" hidden><span class="scan-spinner" aria-hidden="true"></span><span>${labels.calculating}</span></div>
        <p id="hashResult" hidden></p>
        <p id="threatResult" hidden></p>
        <button id="copyHash" type="button" hidden>${labels.copy}</button>
      </div>
      <p id="scanStatus">${labels.pending}</p>
      <small>${labels.privacy}</small>
    </div>
  `;



  const folderState = window.SECURITYPiFolderState;
  folderState.labels = labels;

  const androidBridge = window.SecurityPiAndroid;
  if (androidBridge && typeof androidBridge.hasSelectedFolder === "function") {
    try {
      folderState.selected = !!androidBridge.hasSelectedFolder();
    } catch (_) {
      folderState.selected = false;
    }
  }

  const folderResults = $("folderScanResults");
  folderResults.replaceChildren();

  folderState.results.forEach(item => {
    renderFolderScanItem(item, labels);
  });

  const folderButton = $("startFolderScan");
  const folderStatus = $("folderScanStatus");
  const folderProgress = $("folderScanProgress");
  const folderLoading = $("folderScanLoading");

  folderButton.disabled = folderState.running;
  folderLoading.hidden = !folderState.running;

  if (folderState.running) {
    folderStatus.hidden = false;
    folderStatus.textContent = labels.folderRunning;
  } else if (folderState.scanned > 0 || folderState.fatalError) {
    folderStatus.hidden = false;
    const partial = folderState.errors > 0 || folderState.limitReached;
    const completionLabel = folderState.fatalError
      ? labels.folderFailed
      : partial ? labels.folderPartial : labels.folderComplete;

    folderStatus.textContent = completionLabel +
      " — " + labels.folderProgress + ": " + folderState.scanned +
      " | " + labels.folderErrors + ": " + folderState.errors +
      " | " + labels.folderThreats + ": " + folderState.threats +
      " | " + labels.folderNotFound + ": " + folderState.notFound +
      " | " + labels.folderUnknownCount + ": " + folderState.unknown;

    if (folderState.limitReached) {
      folderStatus.textContent += " — " + labels.folderLimit;
    }
    if (folderState.fatalError) {
      folderStatus.textContent += " — " + folderState.fatalError;
    }
  } else if (folderState.selected) {
    folderStatus.hidden = false;
    folderStatus.textContent = labels.folderSelected;
  }

  if (folderState.scanned > 0) {
    folderProgress.hidden = false;
    folderProgress.textContent = labels.folderProgress + ": " +
      folderState.scanned + " | " + labels.folderErrors + ": " +
      folderState.errors;
  }

  function playScanCrack(button) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 200 60");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("class", "scan-crack-overlay");
    svg.setAttribute("aria-hidden", "true");

    const paths = [
      "M18 0 L28 14 L20 22 L37 34 L30 60",
      "M75 0 L68 12 L83 20 L73 31 L90 60",
      "M145 0 L134 14 L150 25 L139 38 L155 60",
      "M185 0 L174 12 L188 22 L176 38 L190 60"
    ];

    paths.forEach((d, index) => {
      const path = document.createElementNS(ns, "path");
      path.setAttribute("d", d);
      path.setAttribute("pathLength", "1");
      path.style.strokeDasharray = "1";
      path.style.strokeDashoffset = "1";
      path.style.animationDelay = (index * 80) + "ms";
      svg.appendChild(path);
    });

    button.querySelector(".scan-crack-overlay")?.remove();
    button.appendChild(svg);
    button.classList.remove("scan-crack-active");
    void button.offsetWidth;
    button.classList.add("scan-crack-active");
    setTimeout(() => {
      svg.remove();
      button.classList.remove("scan-crack-active");
    }, 1400);
  }

  folderButton.addEventListener("click", () => {
    const bridge = window.SecurityPiAndroid;

    if (folderState.running) return;

    if (!bridge || typeof bridge.startFolderScan !== "function" ||
        typeof bridge.chooseFolder !== "function") {
      folderStatus.hidden = false;
      folderStatus.textContent = labels.folderNoAndroid;
      return;
    }

    if (!folderState.selected) {
      folderStatus.hidden = false;
      folderStatus.textContent = fa
        ? "لطفاً پوشه حافظه گوشی را انتخاب کن."
        : "Please select a storage folder.";
      try {
        bridge.chooseFolder();
      } catch (_) {
        folderStatus.textContent = labels.folderSelectFailed;
      }
      return;
    }

    playScanCrack(folderButton);
    folderState.results = [];
    folderState.scanned = 0;
    folderState.errors = 0;
    folderState.threats = 0;
    folderState.notFound = 0;
    folderState.unknown = 0;
    folderState.limitReached = false;
    folderState.fatalError = "";
    folderState.running = true;
    folderLoading.hidden = false;

    folderResults.replaceChildren();
    folderProgress.hidden = true;
    folderStatus.hidden = false;
    folderStatus.textContent = labels.folderRunning;
    folderButton.disabled = true;

    try {
      const started = bridge.startFolderScan();

      if (!started) {
        folderState.running = false;
        folderLoading.hidden = true;
        folderButton.disabled = false;
        folderStatus.textContent = fa
          ? "شروع اسکن ممکن نشد؛ پوشه را دوباره انتخاب یا وضعیت اسکن را بررسی کن."
          : "Could not start scanning. Re-select the folder or check scan status.";
      }
    } catch (error) {
      folderState.running = false;
      folderLoading.hidden = true;
      folderButton.disabled = false;
      folderStatus.textContent = fa
        ? "خطا در شروع اسکن پوشه."
        : "Error starting folder scan.";
    }
  });

  const picker = $("scanFilePicker");
  let calculatedHash = "";

  $("manualHashButton").addEventListener("click", () => {
    const input = $("manualHashInput");
    const result = $("manualHashResult");
    const hash = input.value.trim().toLowerCase();
    result.hidden = false;

    if (!/^[a-f0-9]{64}$/.test(hash)) {
      result.textContent = labels.manualInvalid;
      return;
    }

    const db = window.SECURITY_PI_THREAT_DB;
    const validDb = db && db.hashes &&
      typeof db.hashes === "object" && !Array.isArray(db.hashes);

    if (!validDb) {
      renderThreatResult(result, null, labels, true);
      return;
    }

    renderThreatResult(result, db.hashes[hash], labels);
  });

  $("chooseScanFile").addEventListener("click", () => {
    picker.click();
  });

  picker.addEventListener("change", () => {
    const file = picker.files && picker.files[0];
    if (!file) return;

    $("scanFileEmpty").hidden = true;
    $("scanFileDetails").hidden = false;
    $("scanFileName").textContent = file.name;
    $("scanFileType").textContent = file.type || (fa ? "نامشخص" : "Unknown");

    const units = ["B", "KB", "MB", "GB"];
    let size = file.size;
    let unit = 0;

    while (size >= 1024 && unit < units.length - 1) {
      size /= 1024;
      unit++;
    }

    $("scanFileSize").textContent =
      `${size.toFixed(unit === 0 ? 0 : 2)} ${units[unit]}`;

    calculatedHash = "";
    $("referenceHash").value = "";
    $("compareResult").hidden = true;
    $("hashButton").disabled = false;
    $("hashResult").hidden = true;
    $("threatResult").hidden = true;
    $("copyHash").hidden = true;
    $("scanStatus").textContent = labels.pending;
    $("hashButton").click();
  });

  $("hashButton").addEventListener("click", async () => {
    const file = picker.files && picker.files[0];
    if (!file) return;

    if (file.size > 50 * 1024 * 1024) {
      $("scanStatus").textContent = labels.tooLarge;
      return;
    }

    if (!window.crypto || !crypto.subtle) {
      $("scanStatus").textContent = labels.unsupported;
      return;
    }

    const button = $("hashButton");
    button.disabled = true;
    button.textContent = labels.calculating;
    $("scanStatus").textContent = labels.calculating;
    $("hashLoading").hidden = false;

    try {
      const buffer = await file.arrayBuffer();
      const digest = await crypto.subtle.digest("SHA-256", buffer);
      const hash = Array.from(new Uint8Array(digest),
        b => b.toString(16).padStart(2, "0")).join("");

      calculatedHash = hash;
      $("hashResult").textContent = "SHA-256: " + hash;
      $("hashResult").hidden = false;
      $("copyHash").hidden = false;

      const db = window.SECURITY_PI_THREAT_DB;
      const validDb = db && db.hashes && typeof db.hashes === "object" && !Array.isArray(db.hashes);
      if (!validDb) {
        renderThreatResult($("threatResult"), null, labels, true);
      } else {
        renderThreatResult($("threatResult"), db.hashes[hash], labels);
      }

      saveSecurityReport({
        type: "file",
        fileName: file.name,
        hash,
        status: !validDb ? "db-unavailable" :
          db.hashes[hash] ? "threat" : "not-found"
      });

      $("scanStatus").textContent = "SHA-256 OK";

      $("copyHash").onclick = async () => {
        try {
          await navigator.clipboard.writeText(hash);
          $("scanStatus").textContent = labels.copied;
        } catch {
          $("scanStatus").textContent = hash;
        }
      };
    } catch (error) {
      $("scanStatus").textContent = labels.unsupported;
    } finally {
      $("hashLoading").hidden = true;
      button.disabled = false;
      button.textContent = labels.hash;
    }
  });

  $("compareHash").addEventListener("click", () => {
    const reference = $("referenceHash").value.trim();

    if (!/^[a-fA-F0-9]{64}$/.test(reference)) {
      $("compareResult").textContent = labels.invalid;
      $("compareResult").hidden = false;
      return;
    }

    if (!calculatedHash) {
      $("compareResult").textContent = labels.pending;
      $("compareResult").hidden = false;
      return;
    }

    const matches = calculatedHash.toLowerCase() === reference.toLowerCase();
    $("compareResult").textContent = matches ? labels.match : labels.mismatch;
    $("compareResult").hidden = false;
  });
}



function renderReports() {
  const fa = language === "fa";
  const root = $("pageContent");
  const reports = getSecurityReports();

  const labels = fa ? {
    total: "کل گزارش‌ها",
    threats: "تهدیدهای شناسایی‌شده",
    errors: "خطاهای اسکن",
    clear: "پاک‌کردن تاریخچه",
    empty: "هنوز گزارشی ثبت نشده است.",
    file: "اسکن فایل",
    folderFile: "فایل داخل پوشه",
    folderSummary: "خلاصه اسکن پوشه",
    threat: "تهدید شناسایی شد",
    notFound: "در پایگاه فعلی پیدا نشد؛ سلامت تأیید نشده است",
    unavailable: "پایگاه تهدید در دسترس نیست",
    error: "خطا در بررسی",
    invalid: "هش نامعتبر",
    completed: "اسکن کامل شد",
    partial: "اسکن ناقص",
    scanned: "فایل بررسی‌شده",
    errorsCount: "خطاها",
    threatsCount: "تهدیدها",
    notFoundCount: "بدون تطابق",
    unknownCount: "غیرقابل ارزیابی",
    limit: "محدودیت تعداد فایل اعمال شد",
    confirm: "آیا از پاک‌کردن تمام گزارش‌ها مطمئن هستی؟",
    cleared: "تاریخچه پاک شد.",
    clearFailed: "پاک‌کردن تاریخچه انجام نشد.",
    unknown: "نامشخص",
    hash: "SHA-256"
  } : {
    total: "Total reports",
    threats: "Detected threats",
    errors: "Scan errors",
    clear: "Clear history",
    empty: "No reports have been recorded yet.",
    file: "File scan",
    folderFile: "Folder file",
    folderSummary: "Folder scan summary",
    threat: "Threat detected",
    notFound: "Not found in current database; safety not confirmed",
    unavailable: "Threat database unavailable",
    error: "Inspection error",
    invalid: "Invalid hash",
    completed: "Scan completed",
    partial: "Partial scan",
    scanned: "Files scanned",
    errorsCount: "Errors",
    threatsCount: "Threats",
    notFoundCount: "No database match",
    unknownCount: "Unassessed",
    limit: "File-count limit reached",
    confirm: "Are you sure you want to clear all reports?",
    cleared: "History cleared.",
    clearFailed: "Could not clear history.",
    unknown: "Unknown",
    hash: "SHA-256"
  };

  const statusLabels = {
    threat: labels.threat,
    "not-found": labels.notFound,
    "db-unavailable": labels.unavailable,
    error: labels.error,
    "invalid-hash": labels.invalid,
    completed: labels.completed,
    partial: labels.partial
  };

  const typeLabels = {
    file: labels.file,
    "folder-file": labels.folderFile,
    "folder-summary": labels.folderSummary
  };

  const make = (tag, className, value) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (value !== undefined) el.textContent = String(value);
    return el;
  };

  const threatCount = reports.filter(r => r.status === "threat").length;
  const errorCount = reports.filter(r =>
    ["error", "invalid-hash", "db-unavailable"].includes(r.status)
  ).length;

  const header = make("div", "report-header");
  const summary = make("div", "report-summary");

  [
    [labels.total, reports.length],
    [labels.threats, threatCount],
    [labels.errors, errorCount]
  ].forEach(([label, value]) => {
    const card = make("div", "report-stat");
    card.append(make("span", "", label), make("strong", "", value));
    summary.appendChild(card);
  });

  header.appendChild(summary);

  const clear = make("button", "report-clear", labels.clear);
  clear.type = "button";
  clear.disabled = reports.length === 0;
  clear.addEventListener("click", () => {
    if (!window.confirm(labels.confirm)) return;
    try {
      localStorage.removeItem(SECURITY_REPORTS_KEY);
      renderReports();
    } catch {
      window.alert(labels.clearFailed);
    }
  });
  header.appendChild(clear);
  root.appendChild(header);

  if (!reports.length) {
    root.appendChild(make("p", "report-empty", labels.empty));
    return;
  }

  const list = make("div", "report-list");

  reports.slice().reverse().forEach(report => {
    const card = make("article", "report-card");
    const top = make("div", "report-meta");
    const type = typeLabels[report.type] || labels.unknown;
    top.append(
      make("strong", "report-type", type),
      make("time", "report-time",
        Number.isFinite(Number(report.timestamp))
          ? new Date(Number(report.timestamp)).toLocaleString(
              fa ? "fa-IR" : "en-US"
            )
          : labels.unknown)
    );
    card.appendChild(top);

    if (report.fileName) {
      card.appendChild(make("p", "report-filename", report.fileName));
    }

    const status = make(
      "p",
      "report-status status-" +
        (statusLabels[report.status] ? report.status : "error"),
      statusLabels[report.status] || labels.error
    );
    card.appendChild(status);

    if (report.hash) {
      const hash = make("p", "report-hash");
      hash.append(
        make("span", "", labels.hash + ": "),
        make("code", "", report.hash)
      );
      card.appendChild(hash);
    }

    if (report.type === "folder-summary") {
      const details = make("p", "report-details",
        labels.scanned + ": " + (report.scanned || 0) +
        " | " + labels.errorsCount + ": " + (report.errors || 0) +
        " | " + labels.threatsCount + ": " + (report.threats || 0) +
        " | " + labels.notFoundCount + ": " + (report.notFound || 0) +
        " | " + labels.unknownCount + ": " + (report.unknown || 0)
      );
      card.appendChild(details);
      if (report.limitReached) {
        card.appendChild(make("p", "report-details", labels.limit));
      }
    }

    list.appendChild(card);
  });

  root.appendChild(list);
}

function renderApps() {
  const fa = language === "fa";
  const root = $("pageContent");

  const labels = fa ? {
    refresh: "بارگذاری مجدد",
    loading: "در حال دریافت فهرست برنامه‌ها...",
    unavailable: "این قابلیت فقط در نسخه اندروید برنامه در دسترس است.",
    error: "دریافت فهرست برنامه‌ها با خطا مواجه شد.",
    empty: "برنامه قابل‌نمایشی پیدا نشد.",
    count: "برنامه نصب‌شده",
    package: "شناسه بسته"
  } : {
    refresh: "Refresh",
    loading: "Loading installed apps...",
    unavailable: "This feature is available only in the Android app.",
    error: "Could not load installed applications.",
    empty: "No launchable applications were found.",
    count: "Installed apps",
    package: "Package ID"
  };

  const make = (tag, className, value) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (value !== undefined) el.textContent = String(value);
    return el;
  };

  root.textContent = "";

  const toolbar = make("div", "apps-toolbar");
  const count = make("span", "apps-count", labels.loading);
  const refresh = make("button", "apps-refresh", labels.refresh);
  refresh.type = "button";
  refresh.addEventListener("click", renderApps);
  toolbar.append(count, refresh);
  root.appendChild(toolbar);

  const list = make("div", "apps-list");
  root.appendChild(list);

  if (!window.SecurityPiAndroid ||
      typeof window.SecurityPiAndroid.getInstalledApps !== "function") {
    count.textContent = "";
    list.appendChild(make("p", "apps-message", labels.unavailable));
    return;
  }

  try {
    const raw = window.SecurityPiAndroid.getInstalledApps();
    const apps = JSON.parse(raw);

    if (!Array.isArray(apps)) throw new Error("Invalid app list");

    count.textContent = labels.count + ": " + apps.length;

    if (!apps.length) {
      list.appendChild(make("p", "apps-message", labels.empty));
      return;
    }

    apps.forEach(app => {
      if (!app || typeof app.name !== "string" ||
          typeof app.packageName !== "string") return;

      const card = make("article", "app-card");
      const icon = make("img", "app-icon");
      icon.alt = "";
      icon.width = 56;
      icon.height = 56;
      icon.loading = "lazy";

      if (typeof app.icon === "string" &&
          /^[A-Za-z0-9+/=]+$/.test(app.icon)) {
        icon.src = "data:image/png;base64," + app.icon;
      }

      const details = make("div", "app-meta");
      details.append(
        make("strong", "app-name", app.name),
        make("span", "app-package",
          labels.package + ": " + app.packageName)
      );

      card.append(icon, details);
      list.appendChild(card);
    });

    if (!list.children.length) {
      list.appendChild(make("p", "apps-message", labels.empty));
    }
  } catch (_) {
    count.textContent = "";
    list.textContent = "";
    list.appendChild(make("p", "apps-message", labels.error));
  }
}

function renderAbout() {
  const t = translations[language];

  $("pageContent").innerHTML = `
    <section class="about-card">
      <div class="about-mark"><img src="./spider-antivirus-icon.webp" alt="SPIDER Antivirus"></div>
      <div class="about-brand">SPIDER <span>Antivirus</span></div>
      <h3>${t.creator}</h3>
      <strong class="about-developer">ClassKabir</strong>
      <div class="about-contact">
        <a href="mailto:ClassKabir@gmail.com">
          <span class="gmail-label" aria-label="Gmail">
            <svg width="22" height="22" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Gmail">
              <path fill="#4285F4" d="M2 6.5A2.5 2.5 0 0 1 4.5 4H5v16H4a2 2 0 0 1-2-2z"/>
              <path fill="#34A853" d="M19 4h.5A2.5 2.5 0 0 1 22 6.5V18a2 2 0 0 1-2 2h-1z"/>
              <path fill="#EA4335" d="M2 6.5 12 14l10-7.5V5.8a1.8 1.8 0 0 0-2.9-1.4L12 9.5 4.9 4.4A1.8 1.8 0 0 0 2 5.8z"/>
              <path fill="#C5221F" d="M5 8.7 12 14l7-5.3V20H5z"/>
            </svg>
          </span>
          <strong dir="ltr">ClassKabir@gmail.com</strong>
        </a>
        <a href="https://t.me/ClassKabir" target="_blank" rel="noopener noreferrer">
          <span class="telegram-label" aria-label="Telegram">
            <svg width="22" height="22" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-label="Telegram" role="img">
              <circle cx="12" cy="12" r="12" fill="#229ED9"/>
              <path d="M18.8 6.7 16.3 18c-.2.8-.7 1-1.4.6l-3.8-2.8-1.8 1.7c-.2.2-.4.4-.8.4l.3-3.9 7.1-6.4c.3-.3-.1-.4-.5-.2l-8.8 5.5-3.8-1.2c-.8-.3-.8-.8.2-1.2l15-5.8c.7-.2 1.2.2 1 1z" fill="#fff"/>
            </svg>
          </span>
          <strong dir="ltr">@ClassKabir</strong>
        </a>
      </div>
      <p class="about-note">SPIDER Antivirus</p>
    </section>
  `;
}
function updateNavigation(page) {
  document.querySelectorAll(".bottom-nav [data-nav]").forEach(button => {
    const active = button.dataset.nav === page;
    button.classList.toggle("active", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
}

function showPage(page) {
  const t = translations[language];

  if (!pageNames[page]) return;

  $("workspace").dataset.page = page;
  $("pageTitle").textContent = t[pageNames[page]];
  $("pageDescription").textContent = t.descriptions[page];
  $("pageContent").textContent = "";

  if (page === "scanner") renderScanner();
  if (page === "apps") renderApps();
  if (page === "reports") renderReports();
  if (page === "about") renderAbout();
  updateNavigation(page);

  $("workspace").hidden = false;

  dashboardSections.forEach(selector => {
    const element = document.querySelector(selector);
    if (element) element.hidden = true;
  });

  $("workspace").scrollIntoView({
    behavior:"smooth",
    block:"start"
  });
}

function showDashboard() {
  updateNavigation("home");
  $("workspace").hidden = true;

  dashboardSections.forEach(selector => {
    const element = document.querySelector(selector);
    if (element) element.hidden = false;
  });
}

document.querySelectorAll(".tool[data-page]").forEach(button => {
  button.addEventListener("click", () => {
    showPage(button.dataset.page);
  });
});

document.querySelectorAll(".bottom-nav [data-nav]").forEach(button => {
  button.addEventListener("click", () => {
    const page = button.dataset.nav;
    if (page === "home") showDashboard();
    else showPage(page);
  });
});

$("back").addEventListener("click", showDashboard);

$("language").addEventListener("click", () => {
  language = language === "fa" ? "en" : "fa";
  setLanguage();
});

setLanguage();
