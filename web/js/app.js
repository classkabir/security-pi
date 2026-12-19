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
      apps:"در این بخش اطلاعات برنامه‌های نصب‌شده و مجوزهای قابل‌دسترسی بررسی خواهد شد.",
      links:"در این بخش امکان بررسی نشانی‌های اینترنتی مشکوک فراهم می‌شود.",
      privacy:"در این بخش دسترسی‌ها و تنظیمات حریم خصوصی ارزیابی خواهند شد.",
      network:"در این بخش وضعیت اتصال و تنظیمات امنیت شبکه بررسی می‌شود.",
      reports:"گزارش‌ها و تاریخچه بررسی‌ها در این بخش نمایش داده خواهند شد."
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
      apps:"Installed app information and accessible permissions will be reviewed here.",
      links:"Suspicious web addresses can be checked here.",
      privacy:"Privacy settings and permissions will be assessed here.",
      network:"Network connection and security settings will be inspected here.",
      reports:"Security reports and inspection history will appear here."
    }
  }
};

let language = "fa";

const $ = id => document.getElementById(id);

const pageNames = {
  scanner:"scanner",
  apps:"apps",
  links:"links",
  privacy:"privacy",
  network:"network",
  reports:"reports"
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

  if (button) button.disabled = !success || state.running;

  if (status) {
    status.hidden = false;
    status.textContent = state.labels
      ? (success ? state.labels.folderSelected : state.labels.folderSelectFailed)
      : (success ? "پوشه با موفقیت انتخاب شد." : "انتخاب پوشه انجام نشد یا دسترسی ثبت نشد.");
  }
};

window.SECURITYPiScanFile = function(fileName, hash, error) {
  const state = window.SECURITYPiFolderState;
  const item = { fileName: fileName || "", hash: hash || "", error: error || "" };
  state.results.push(item);

  if (item.error || !/^[a-f0-9]{64}$/i.test(item.hash)) {
    state.errors++;
  } else {
    const db = window.SECURITY_PI_THREAT_DB;
    if (db && db.hashes && typeof db.hashes === "object" &&
        !Array.isArray(db.hashes) && db.hashes[item.hash.toLowerCase()]) {
      state.threats++;
    }
  }

  renderFolderScanItem(item, state.labels);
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

window.SECURITYPiScanComplete = function(scanned, errors, limitReached, fatalError) {
  const state = window.SECURITYPiFolderState;
  state.running = false;
  state.scanned = Number(scanned) || 0;
  state.errors = Number(errors) || 0;
  state.limitReached = !!limitReached;
  state.fatalError = fatalError || "";

  const status = document.getElementById("folderScanStatus");
  const button = document.getElementById("startFolderScan");

  if (button) button.disabled = !state.selected;

  if (status && state.labels) {
    status.hidden = false;
    status.textContent = state.labels.folderComplete +
      " — " + state.labels.folderProgress + ": " + state.scanned +
      " | " + state.labels.folderErrors + ": " + state.errors;

    if (state.limitReached) status.textContent += " — " + state.labels.folderLimit;
    if (state.fatalError) status.textContent += " — " + state.fatalError;
  }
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
    folderChoose: "انتخاب پوشه",
    folderStart: "شروع اسکن پوشه",
    folderSelected: "پوشه با موفقیت انتخاب شد.",
    folderSelectFailed: "انتخاب پوشه انجام نشد یا دسترسی ثبت نشد.",
    folderNoAndroid: "انتخاب پوشه فقط در نسخه اندرویدی فعال است.",
    folderRunning: "اسکن پوشه در حال انجام است.",
    folderProgress: "فایل‌های بررسی‌شده",
    folderErrors: "خطاها",
    folderThreats: "تهدیدهای شناسایی‌شده",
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
    folderChoose: "Choose folder",
    folderStart: "Start folder scan",
    folderSelected: "Folder selected successfully.",
    folderSelectFailed: "Folder selection failed or permission was not saved.",
    folderNoAndroid: "Folder selection is available in the Android app only.",
    folderRunning: "Folder scan is running.",
    folderProgress: "Files scanned",
    folderErrors: "Errors",
    folderThreats: "Detected threats",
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
      <button id="chooseScanFolder" type="button">${labels.folderChoose}</button>
      <button id="startFolderScan" type="button" disabled>${labels.folderStart}</button>
      <p id="folderScanStatus" hidden></p>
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
        <p id="hashResult" hidden></p>
        <p id="threatResult" hidden></p>
        <button id="copyHash" type="button" hidden>${labels.copy}</button>
      </div>
      <p id="scanStatus">${labels.pending}</p>
      <small>${labels.privacy}</small>
    </div>
  `;

  $("chooseScanFolder").addEventListener("click", () => {
    if (window.SecurityPiAndroid && typeof window.SecurityPiAndroid.chooseFolder === "function") {
      window.SecurityPiAndroid.chooseFolder();
    } else {
      const status = $("folderScanStatus");
      status.hidden = false;
      status.textContent = fa ? "انتخاب پوشه فقط در نسخه اندرویدی فعال است." : "Folder selection is available in the Android app only.";
    }
  });


  const folderState = window.SECURITYPiFolderState;
  folderState.labels = labels;

  const folderResults = $("folderScanResults");
  folderResults.replaceChildren();

  folderState.results.forEach(item => {
    renderFolderScanItem(item, labels);
  });

  const folderButton = $("startFolderScan");
  const folderStatus = $("folderScanStatus");
  const folderProgress = $("folderScanProgress");

  folderButton.disabled = !folderState.selected || folderState.running;

  if (folderState.running) {
    folderStatus.hidden = false;
    folderStatus.textContent = labels.folderRunning;
  } else if (folderState.scanned > 0) {
    folderStatus.hidden = false;
    folderStatus.textContent = labels.folderComplete +
      " — " + labels.folderProgress + ": " + folderState.scanned +
      " | " + labels.folderErrors + ": " + folderState.errors +
      " | " + labels.folderThreats + ": " + folderState.threats;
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

  folderButton.addEventListener("click", () => {
    const bridge = window.SecurityPiAndroid;

    if (!folderState.selected || folderState.running) return;

    if (!bridge || typeof bridge.startFolderScan !== "function") {
      folderStatus.hidden = false;
      folderStatus.textContent = labels.folderNoAndroid;
      return;
    }

    folderState.results = [];
    folderState.scanned = 0;
    folderState.errors = 0;
    folderState.threats = 0;
    folderState.limitReached = false;
    folderState.fatalError = "";
    folderState.running = true;

    folderResults.replaceChildren();
    folderProgress.hidden = true;
    folderStatus.hidden = false;
    folderStatus.textContent = labels.folderRunning;
    folderButton.disabled = true;

    try {
      const started = bridge.startFolderScan();

      if (!started) {
        folderState.running = false;
        folderButton.disabled = false;
        folderStatus.textContent = fa
          ? "شروع اسکن ممکن نشد؛ پوشه را دوباره انتخاب یا وضعیت اسکن را بررسی کن."
          : "Could not start scanning. Re-select the folder or check scan status.";
      }
    } catch (error) {
      folderState.running = false;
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

function showPage(page) {
  const t = translations[language];

  if (!pageNames[page]) return;

  $("workspace").dataset.page = page;
  $("pageTitle").textContent = t[pageNames[page]];
  $("pageDescription").textContent = t.descriptions[page];
  $("pageContent").textContent = "";

  if (page === "scanner") renderScanner();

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

$("back").addEventListener("click", showDashboard);

$("language").addEventListener("click", () => {
  language = language === "fa" ? "en" : "fa";
  setLanguage();
});

setLanguage();
