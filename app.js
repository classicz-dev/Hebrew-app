

const API_URL = "https://script.google.com/macros/s/AKfycbyeda1O1hCLvK_DFquHPeHlNN5AtlySaam-28w4bpzEtuQZ_GuzpZe6ZH7T4BL3pu4M/exec";

let VOCAB_DATA = [];
let currentCategory = "all";
let searchQuery = "";
let isProUser = localStorage.getItem("3lang_pro_active") === "true";
let currentAiOptions = [];

const AI_SCENARIOS = {
  workshop: [
    {
      th: "หัวหน้า: เช้านี้ช่วยตัดแผ่นพลาสวูดขนาด 120x240 ซม. จำนวน 5 แผ่น แล้วเจาะรูมุมทั้ง 4 ด้านให้หน่อย",
      en: "Boss: This morning, cut 5 PVC foam boards (120x240 cm) and drill holes on all 4 corners.",
      he: "הבוקר תחתוך חמישה לוחות פי וי סי ותקדח חורים בארבע פינות",
      read: "ฮา-โบ-เกอร์ ทัค-ทอค คา-มี-ชา ลู-โคต พี-วี-ซี เว-ทิก-ดัค โค-รีม เบ-อาร์-บา พี-โนต"
    },
    [
      {
        th: "รับทราบครับ เดี๋ยวผมจัดการให้เสร็จก่อนเที่ยง",
        en: "Understood, I will finish it before noon.",
        he: "הבנתי אני אסיים את זה לפני הצהריים",
        read: "เฮ-วัน-ติ อา-นี อา-ซา-เยม เอต เซ ลิฟ-เน ฮา-ซอ-โฮ-รา-ยิม"
      },
      {
        th: "ขอโทษครับ ช่วยวัดขนาดให้ดูอีกครั้งได้ไหมครับ?",
        en: "Sorry, can you measure the size for me again?",
        he: "סליחה אפשר למדוד לי את המידה שוב",
        read: "สลิ-คา เอฟ-ชาร์ ลิม-โดด ลี เอต ฮา-มี-ดา ชูฟ"
      },
      {
        th: "ดอกสว่านหมดครับ ขอเบิกดอกสว่านใหม่หน่อย",
        en: "We are out of drill bits, I need a new one.",
        he: "נגמרו המקדחים צריך מקדח חדש",
        read: "นิก-เม-รู ฮา-มัก-เด-คีม ซา-ริค มัก-เด-อัค คา-ดัช"
      }
    ]
  ],
  market: [
    {
      th: "คนขาย: สวัสดีครับ รับอะไรดีครับ? วันนี้ไก่สดกับผักเพิ่งมาลงใหม่เลย",
      en: "Seller: Hello, what would you like? Fresh chicken and vegetables just arrived today.",
      he: "שלום מה תרצה לקנות היום הגיע עוף טרי וירקות",
      read: "ชา-โลม มา ติร-เซ ลิค-โนต ฮา-ยอม ฮิ-กี-อา โอฟ ทา-รี เว-เย-รา-โคต"
    },
    [
      {
        th: "ขอเนื้อไก่ 2 กิโลกรัม กับมะเขือเทศ 1 กิโลกรัมครับ",
        en: "I want 2 kilos of chicken and 1 kilo of tomatoes.",
        he: "אני רוצה שני קילו עוף וקילו עגבניות",
        read: "อา-นี โร-เซ ชเน คี-โล โอฟ เว-คี-โล อัก-วา-นี-โยต"
      },
      {
        th: "ทั้งหมดราคาเท่าไหร่ครับ? จ่ายบัตรเครดิตได้ไหม?",
        en: "How much is everything? Can I pay by card?",
        he: "כמה הכל עולה אפשר לשלם באשראי",
        read: "คา-มา ฮา-โคล โอ-เล เอฟ-ชาร์ เล-ชา-เลม บา-อัช-ไร"
      },
      {
        th: "ขอถุงพลาสติก 2 ใบ และขอใบเสร็จด้วยครับ",
        en: "Two plastic bags and a receipt please.",
        he: "אפשר שתי שקיות וקבלה בבקשה",
        read: "เอฟ-ชาร์ ชเต ซัค-คี-โยต เว-คา-บา-ลา บา-วา-คา-ชา"
      }
    ]
  ],
  medical: [
    {
      th: "คุณหมอ: สวัสดีครับ วันนี้มีอาการเจ็บป่วยตรงไหนครับ?",
      en: "Doctor: Hello, what symptoms do you have today?",
      he: "שלום ממה אתה סובל היום איפה כואב לך",
      read: "ชา-โลม มี-มา อา-ตา โซ-เวล ฮา-ยอม เอ-โฟ โค-เอฟ เล-คา"
    },
    [
      {
        th: "ผมปวดหัว มีไข้ และเจ็บคอมา 2 วันแล้วครับ",
        en: "I have had a headache, fever, and sore throat for 2 days.",
        he: "כואב לי הראש יש לי חום וכאב גרון כבר יומיים",
        read: "โค-เอฟ ลี ฮา-โรช เยช ลี คม เว-เค-เอฟ กา-โรน ควาร์ ยอ-มา-ยิม"
      },
      {
        th: "ผมปวดหลังมากจากการยกของหนักครับ",
        en: "My back hurts a lot from lifting heavy things.",
        he: "כואב לי מאוד הגב מהרמת דברים כבדים",
        read: "โค-เอฟ ลี เม-ออด ฮา-กัฟ เม-ฮา-รา-มัต ดวา-รีม คเว-ดีม"
      },
      {
        th: "ผมมีประกันสุขภาพ และขอใบรับรองแพทย์หยุดงานด้วยครับ",
        en: "I have health insurance, and I need a medical certificate for work.",
        he: "יש לי ביטוח רפואי ואני צריך אישור מחלה לעבודה",
        read: "เยช ลี บี-ตู-อัค เร-ฟู-อี เว-อา-นี ซา-ริค อี-ชูร์ มา-คา-ลา ลา-อา-โว-ดา"
      }
    ]
  ],
  money: [
    {
      th: "หัวหน้า: นี่สลิปเงินเดือนของเดือนนี้ ลองเช็กชั่วโมงโอทีดูนะ",
      en: "Boss: Here is this month's payslip, check your overtime hours.",
      he: "הנה תלוש המשכורת של החודש תבדוק את השעות הנוספות",
      read: "ฮี-เน ทลุช ฮา-มัส-โค-เรต เชล ฮา-โค-เดช ทิฟ-ดอค เอต ฮา-ชา-โอต ฮา-โน-ซา-โฟต"
    },
    [
      {
        th: "ขอบคุณครับ ช่วยอธิบายยอดหักภาษีตรงนี้ให้หน่อยได้ไหมครับ?",
        en: "Thank you, can you explain this tax deduction amount?",
        he: "תודה אפשר להסביר לי את הניכוי מס הזה",
        read: "โท-ดา เอฟ-ชาร์ เล-ฮัส-เบียร์ ลี เอต ฮา-นี-คุย มัส ฮา-เซ"
      },
      {
        th: "ชั่วโมงโอทีวันศุกร์ที่แล้วยังไม่เข้าครับ ช่วยเช็กให้หน่อย",
        en: "Overtime hours from last Friday are missing, please check.",
        he: "חסרות לי שעות נוספות מיום שישי שעבר תבדוק בבקשה",
        read: "คา-เซ-โรต ลี ชา-โอต โน-ซา-โฟต มี-ยอม ชี-ชี เช-อา-วาร์ ทิฟ-ดอค บา-วา-คา-ชา"
      },
      {
        th: "เงินเดือนโอนเข้าบัญชีธนาคารเรียบร้อยแล้ว ขอบคุณมากครับ",
        en: "The salary was transferred to my bank account, thank you very much.",
        he: "המשכורת נכנסה לחשבון הבנק תודה רבה",
        read: "ฮา-มัส-โค-เรต นิค-เน-ซา เล-เคช-บอน ฮา-แบงก์ โท-ดา รา-บา"
      }
    ]
  ]
};

function getDeviceId() {
  let id = localStorage.getItem("3lang_device_id");
  if (!id) {
    id = "DEV-" + Math.random().toString(36).substring(2, 10).toUpperCase();
    localStorage.setItem("3lang_device_id", id);
  }
  return id;
}

function speakHebrewSafe(text) {
  if (!("speechSynthesis" in window)) {
    alert("เบราว์เซอร์นี้ไม่รองรับเสียงอ่านอัตโนมัติครับ");
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "he-IL";
  utter.rate = 0.85;
  const voices = window.speechSynthesis.getVoices();
  const heVoice = voices.find(v => v.lang && v.lang.toLowerCase().includes("he"));
  if (heVoice) utter.voice = heVoice;
  window.speechSynthesis.speak(utter);
}

if ("speechSynthesis" in window) {
  window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
}

function getVocabContainer() {
  return document.getElementById("vocabContainer") || document.getElementById("vocabList");
}

async function loadVocabFromSheet(forceRefresh = false) {
  const container = getVocabContainer();
  const cached = localStorage.getItem("3lang_vocab_cache");

  if (cached && !forceRefresh) {
    try {
      VOCAB_DATA = JSON.parse(cached);
      renderVocab();
    } catch (e) {}
  } else if (container) {
    container.innerHTML = `<div class="text-center py-10 text-slate-500 text-sm">⏳ กำลังโหลดคลังคำศัพท์ล่าสุดจากฐานข้อมูล...</div>`;
  }

  try {
    const res = await fetch(`${API_URL}?action=getVocab`);
    const data = await res.json();
    if (Array.isArray(data) && data.length > 0) {
      VOCAB_DATA = data;
      localStorage.setItem("3lang_vocab_cache", JSON.stringify(data));
      renderVocab();
      if (forceRefresh) alert(`อัปเดตคลังคำศัพท์สำเร็จ! (ทั้งหมด ${data.length} รายการ)`);
    }
  } catch (err) {
    if (VOCAB_DATA.length === 0 && container) {
      container.innerHTML = `<div class="text-center py-10 text-red-600 text-sm">⚠️ ไม่สามารถโหลดข้อมูลได้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วกดปุ่มรีเฟรช</div>`;
    }
  }
}

function renderVocab() {
  const container = getVocabContainer();
  if (!container) return;

  const filtered = VOCAB_DATA.filter(item => {
    const matchCat = currentCategory === "all" || item.category === currentCategory;
    if (!matchCat) return false;
    if (!searchQuery) return true;
    return (
      (item.th && item.th.toLowerCase().includes(searchQuery)) ||
      (item.en && item.en.toLowerCase().includes(searchQuery)) ||
      (item.he && item.he.includes(searchQuery)) ||
      (item.he_read && item.he_read.toLowerCase().includes(searchQuery))
    );
  });

  if (filtered.length === 0) {
    container.innerHTML = `<div class="text-center py-10 text-slate-400 text-sm">ไม่พบคำศัพท์ที่ค้นหา ลองพิมพ์คำสั้นๆ เช่น "ไก่", "สว่าน", "ปวดหัว"</div>`;
    return;
  }

  const displayItems = filtered.slice(0, 150);
  const catNames = {
    workshop: "🛠️ งานช่าง/โรงงาน",
    daily: "🛒 ชีวิตประจำวัน",
    medical: "🏥 โรงพยาบาล/ยา",
    money: "💰 เงินเดือน/เอกสาร"
  };

  let html = `<div class="text-[11px] text-slate-500 px-1 flex justify-between">
    <span>พบ ${filtered.length.toLocaleString()} รายการ ${filtered.length > 150 ? "(แสดง 150 รายการแรก พิมพ์ค้นหาเพื่อเจาะจง)" : ""}</span>
    <span>${isProUser ? "🔓 ปลดล็อกทั้งหมดแล้ว" : "🔒 สมาชิกฟรีเห็น 51 คำแรก"}</span>
  </div>`;

  displayItems.forEach(item => {
    const locked = item.tier === "pro" && !isProUser;
    const catLabel = catNames[item.category] || item.category;

    if (locked) {
      html += `
      <div onclick="openProModal()" class="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-sm flex items-center justify-between cursor-pointer hover:border-amber-400 transition">
        <div class="space-y-1">
          <span class="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-medium">${catLabel}</span>
          <h3 class="font-bold text-slate-800 text-sm">${item.th}</h3>
          <p class="text-xs text-slate-400 blur-[3px] select-none">שלום תודה רבה • ซ่อนคำอ่านฮิบรู</p>
        </div>
        <div class="shrink-0 bg-amber-100 text-amber-800 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1">
          <span>🔒</span><span>Pro</span>
        </div>
      </div>`;
    } else {
      const safeHe = item.he.replace(/'/g, "\\'");
      html += `
      <div class="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-sm space-y-2">
        <div class="flex justify-between items-start gap-2">
          <div>
            <span class="text-[10px] bg-blue-50 text-blue-800 px-2 py-0.5 rounded-full font-semibold">${catLabel}</span>
            <h3 class="font-bold text-slate-900 text-base mt-1">${item.th}</h3>
            <p class="text-xs text-slate-500">${item.en}</p>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button onclick="speakHebrewSafe('${safeHe}')" class="bg-blue-100 hover:bg-blue-200 text-blue-900 p-2.5 rounded-xl font-bold text-xs shadow-sm active:scale-95 transition" title="ฟังเสียงอ่าน">
              🔊 ฟัง
            </button>
            <button onclick="openBigScreenById('${item.id}')" class="bg-slate-100 hover:bg-slate-200 text-slate-700 p-2.5 rounded-xl text-xs font-bold active:scale-95 transition" title="ขยายตัวใหญ่ให้คนอิสราเอลอ่าน">
              ⛶
            </button>
          </div>
        </div>
        <div class="bg-slate-50 rounded-xl p-2.5 border border-slate-100 flex flex-col items-end">
          <p dir="rtl" class="text-xl font-extrabold text-blue-950 tracking-wide">${item.he}</p>
          <p class="text-xs font-bold text-amber-700 mt-0.5">🗣️ อ่านว่า: ${item.he_read}</p>
        </div>
        ${item.note ? `<p class="text-[11px] text-slate-500">💡 ${item.note}</p>` : ""}
      </div>`;
    }
  });

  container.innerHTML = html;
}


  if (filtered.length === 0) {
    container.innerHTML = `<div class="text-center py-10 text-slate-400 text-sm">ไม่พบคำศัพท์ที่ค้นหา ลองพิมพ์คำสั้นๆ เช่น "ไก่", "สว่าน", "ปวดหัว"</div>`;
    return;
  }

  const displayItems = filtered.slice(0, 150);
  const catNames = {
    workshop: "🛠️ งานช่าง/โรงงาน",
    daily: "🛒 ชีวิตประจำวัน",
    medical: "🏥 โรงพยาบาล/ยา",
    money: "💰 เงินเดือน/เอกสาร"
  };

  let html = `<div class="text-[11px] text-slate-500 px-1 flex justify-between">
    <span>พบ ${filtered.length.toLocaleString()} รายการ ${filtered.length > 150 ? "(แสดง 150 รายการแรก พิมพ์ค้นหาเพื่อเจาะจง)" : ""}</span>
    <span>${isProUser ? "🔓 ปลดล็อกทั้งหมดแล้ว" : "🔒 สมาชิกฟรีเห็น 51 คำแรก"}</span>
  </div>`;

  displayItems.forEach(item => {
    const locked = item.tier === "pro" && !isProUser;
    const catLabel = catNames[item.category] || item.category;

    if (locked) {
      html += `
      <div onclick="openProModal()" class="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-sm flex items-center justify-between cursor-pointer hover:border-amber-400 transition">
        <div class="space-y-1">
          <span class="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-medium">${catLabel}</span>
          <h3 class="font-bold text-slate-800 text-sm">${item.th}</h3>
          <p class="text-xs text-slate-400 blur-[3px] select-none">שלום תודה רבה • ซ่อนคำอ่านฮิบรู</p>
        </div>
        <div class="shrink-0 bg-amber-100 text-amber-800 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1">
          <span>🔒</span><span>Pro</span>
        </div>
      </div>`;
    } else {
      const safeHe = item.he.replace(/'/g, "\\'");
      html += `
      <div class="bg-white border border-slate-200 rounded-2xl p-3.5 shadow-sm space-y-2">
        <div class="flex justify-between items-start gap-2">
          <div>
            <span class="text-[10px] bg-blue-50 text-blue-800 px-2 py-0.5 rounded-full font-semibold">${catLabel}</span>
            <h3 class="font-bold text-slate-900 text-base mt-1">${item.th}</h3>
            <p class="text-xs text-slate-500">${item.en}</p>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button onclick="speakHebrewSafe('${safeHe}')" class="bg-blue-100 hover:bg-blue-200 text-blue-900 p-2.5 rounded-xl font-bold text-xs shadow-sm active:scale-95 transition" title="ฟังเสียงอ่าน">
              🔊 ฟัง
            </button>
            <button onclick="openBigScreenById('${item.id}')" class="bg-slate-100 hover:bg-slate-200 text-slate-700 p-2.5 rounded-xl text-xs font-bold active:scale-95 transition" title="ขยายตัวใหญ่ให้คนอิสราเอลอ่าน">
              ⛶
            </button>
          </div>
        </div>
        <div class="bg-slate-50 rounded-xl p-2.5 border border-slate-100 flex flex-col items-end">
          <p dir="rtl" class="text-xl font-extrabold text-blue-950 tracking-wide">${item.he}</p>
          <p class="text-xs font-bold text-amber-700 mt-0.5">🗣️ อ่านว่า: ${item.he_read}</p>
        </div>
        ${item.note ? `<p class="text-[11px] text-slate-500">💡 ${item.note}</p>` : ""}
      </div>`;
    }
  });

  container.innerHTML = html;
}

function switchTab(tab) {
  const isVocab = tab === "vocab";
  document.getElementById("vocabSection").classList.toggle("hidden", !isVocab);
  document.getElementById("aiSection").classList.toggle("hidden", isVocab);
  document.getElementById("tabVocab").className = isVocab
    ? "flex-1 py-2 text-sm font-bold text-blue-900 border-b-2 border-blue-900"
    : "flex-1 py-2 text-sm font-semibold text-slate-500";
  document.getElementById("tabAI").className = !isVocab
    ? "flex-1 py-2 text-sm font-bold text-blue-900 border-b-2 border-blue-900"
    : "flex-1 py-2 text-sm font-semibold text-slate-500";
}

function startAiScenario(type) {
  const chatBox = document.getElementById("aiChatBox");
  const choicesBox = document.getElementById("aiChoicesBox");
  const aiLine = AI_SCENARIOS[type][0];
  currentAiOptions = AI_SCENARIOS[type][1];

  chatBox.innerHTML = `<div class="bg-blue-100 text-blue-950 p-3 rounded-xl rounded-tl-none space-y-1">
    <p class="font-bold text-xs">${aiLine.th}</p>
    <p class="text-[11px] text-slate-600">${aiLine.en}</p>
    <p dir="rtl" class="text-base font-bold text-right text-blue-900 pt-1">${aiLine.he}</p>
    <p class="text-[11px] font-semibold text-amber-800 text-right">🗣️ ${aiLine.read}</p>
  </div>`;
  speakHebrewSafe(aiLine.he);

  choicesBox.innerHTML = `<p class="text-[11px] font-bold text-slate-600">เลือกคำตอบของคุณ:</p>` +
    currentAiOptions.map((opt, idx) => `
      <button onclick="replyAiScenarioByIndex(${idx})" class="w-full text-left bg-slate-50 hover:bg-emerald-50 border border-slate-200 p-2.5 rounded-xl text-xs transition">
        <p class="font-bold text-slate-800">${opt.th}</p>
        <p class="text-[11px] text-amber-700">🗣️ ${opt.read}</p>
      </button>
    `).join("");
}

function replyAiScenarioByIndex(idx) {
  const opt = currentAiOptions[idx];
  if (!opt) return;
  const chatBox = document.getElementById("aiChatBox");
  chatBox.innerHTML += `<div class="bg-emerald-100 text-emerald-950 p-3 rounded-xl rounded-tr-none space-y-1 ml-6">
    <p class="font-bold text-xs">คุณ: ${opt.th}</p>
    <p class="text-[11px] text-slate-600">${opt.en}</p>
    <p dir="rtl" class="text-base font-bold text-right text-emerald-900 pt-1">${opt.he}</p>
    <p class="text-[11px] font-semibold text-amber-800 text-right">🗣️ ${opt.read}</p>
  </div>`;
  speakHebrewSafe(opt.he);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function updateProUI() {
  const badge = document.getElementById("statusBadge");
  const btn = document.getElementById("proBtn");
  const savedKey = localStorage.getItem("3lang_pro_key") || "TEST-PRO";
  if (isProUser && badge && btn) {
    badge.textContent = `PRO ★ ${savedKey}`;
    badge.className = "text-xs bg-amber-400 text-blue-950 px-2 py-0.5 rounded font-bold";
  } else if (badge) {
    badge.textContent = "เวอร์ชันทดลองใช้ฟรี";
    badge.className = "text-xs bg-blue-800 px-2 py-0.5 rounded text-blue-200";
  }
}

function openProModal() {
  document.getElementById("proModal").classList.remove("hidden");
}

function closeProModal() {
  document.getElementById("proModal").classList.add("hidden");
}

async function activateLicense() {
  const key = document.getElementById("licenseInput").value.trim().toUpperCase();
  const msg = document.getElementById("licenseMsg");
  const btn = document.getElementById("activateBtn");
  if (!key) return;

  btn.disabled = true;
  btn.textContent = "กำลังตรวจสอบรหัส...";
  msg.classList.add("hidden");

  if (key === "TEST-PRO") {
    localStorage.setItem("3lang_pro_active", "true");
    localStorage.setItem("3lang_pro_key", "TEST-PRO");
    isProUser = true;
    updateProUI();
    renderVocab();
    alert("ปลดล็อกเวอร์ชัน Pro สำเร็จ! (โหมดทดสอบ)");
    btn.disabled = false;
    btn.textContent = "ยืนยันรหัสปลดล็อก";
    closeProModal();
    return;
  }

  try {
    const res = await fetch(`${API_URL}?action=verify&key=${encodeURIComponent(key)}&device=${encodeURIComponent(getDeviceId())}`);
    const data = await res.json();
    if (data.valid) {
      localStorage.setItem("3lang_pro_active", "true");
      localStorage.setItem("3lang_pro_key", key);
      isProUser = true;
      updateProUI();
      renderVocab();
      alert("🎉 " + (data.message || "ปลดล็อกเวอร์ชัน Pro เรียบร้อยแล้ว!"));
      closeProModal();
    } else {
      msg.textContent = "❌ " + (data.message || "รหัสไม่ถูกต้องหรือถูกใช้งานครบจำนวนเครื่องแล้ว");
      msg.className = "text-xs mt-1 text-center text-red-600 font-medium";
      msg.classList.remove("hidden");
    }
  } catch (err) {
    msg.textContent = "⚠️ ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาเช็กอินเทอร์เน็ต";
    msg.className = "text-xs mt-1 text-center text-amber-600";
    msg.classList.remove("hidden");
  } finally {
    btn.disabled = false;
    btn.textContent = "ยืนยันรหัสปลดล็อก";
  }
}

function openBigScreenById(id) {
  const item = VOCAB_DATA.find(x => x.id === id);
  if (!item) return;
  document.getElementById("bigTh").textContent = item.th;
  document.getElementById("bigHe").textContent = item.he;
  document.getElementById("bigRead").textContent = item.he_read;
  document.getElementById("bigAudioBtn").onclick = () => speakHebrewSafe(item.he);
  document.getElementById("bigScreenModal").classList.remove("hidden");
}

function closeBigScreen() {
  document.getElementById("bigScreenModal").classList.add("hidden");
}

function handleInstallClick() {
  document.getElementById("installGuideModal").classList.remove("hidden");
}

function switchProTab(tab) {
  const isReg = tab === "register";
  document.getElementById("proRegisterSection").classList.toggle("hidden", !isReg);
  document.getElementById("proActivateSection").classList.toggle("hidden", isReg);
  document.getElementById("tabBtnRegister").className = isReg
    ? "py-2 rounded-lg bg-blue-900 text-white shadow"
    : "py-2 rounded-lg text-slate-600";
  document.getElementById("tabBtnActivate").className = !isReg
    ? "py-2 rounded-lg bg-blue-900 text-white shadow"
    : "py-2 rounded-lg text-slate-600";
}

function compressImageToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxW = 800;
        const scale = img.width > maxW ? maxW / img.width : 1;
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.7));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function submitAutoRegister() {
  const customer = document.getElementById("regCustomerName").value.trim();
  const method = document.getElementById("regPayMethod").value;
  const fileInput = document.getElementById("regSlipFile");
  const msg = document.getElementById("regMsg");
  const btn = document.getElementById("autoRegBtn");

  if (!customer) return alert("กรุณากรอกชื่อเล่นหรือเบอร์ติดต่อครับ");
  if (!fileInput.files || fileInput.files.length === 0) return alert("กรุณาแนบรูปสลิปการโอนเงินก่อนยืนยันครับ");

  btn.disabled = true;
  btn.textContent = "⏳ กำลังอัปโหลดสลิปและตรวจสอบ...";
  msg.classList.add("hidden");

  try {
    const slipBase64 = await compressImageToBase64(fileInput.files[0]);
    const res = await fetch(API_URL, {
      method: "POST",
      body: JSON.stringify({
        action: "autoRegister",
        customer: customer,
        method: method,
        device: getDeviceId(),
        slipBase64: slipBase64,
        mimeType: "image/jpeg"
      })
    });
    const data = await res.json();
    if (data.success && data.key) {
      localStorage.setItem("3lang_pro_active", "true");
      localStorage.setItem("3lang_pro_key", data.key);
      isProUser = true;
      updateProUI();
      renderVocab();
      closeProModal();
      alert(`🎉 สมัครสมาชิกสำเร็จ!\nรหัสของคุณคือ: ${data.key}\n(กรุณาแคปหน้าจอรหัสนี้เก็บไว้ สำหรับใช้ลงทะเบียนเครื่องที่ 2 ได้ฟรีครับ)`);
    } else {
      msg.textContent = "❌ " + (data.message || "เกิดข้อผิดพลาด กรุณาลองใหม่");
      msg.className = "text-xs text-center text-red-600 font-bold";
      msg.classList.remove("hidden");
    }
  } catch (err) {
    msg.textContent = "⚠️ ไม่สามารถส่งข้อมูลได้ กรุณาเช็กอินเทอร์เน็ตแล้วลองอีกครั้ง";
    msg.className = "text-xs text-center text-amber-600 font-bold";
    msg.classList.remove("hidden");
  } finally {
    btn.disabled = false;
    btn.textContent = "🚀 ยืนยันโอนเงิน & รับรหัสอัตโนมัติทันที";
  }
}

async function verifyProStatusInBackground() {
  const savedKey = localStorage.getItem("3lang_pro_key");
  const isPro = localStorage.getItem("3lang_pro_active") === "true";
  if (!isPro) return;

  if (!savedKey) {
    localStorage.removeItem("3lang_pro_active");
    isProUser = false;
    updateProUI();
    renderVocab();
    return;
  }

  if (savedKey === "TEST-PRO") return;

  try {
    const res = await fetch(`${API_URL}?action=verify&key=${encodeURIComponent(savedKey)}&device=${encodeURIComponent(getDeviceId())}`);
    const data = await res.json();

    if (data && data.valid === false) {
      localStorage.removeItem("3lang_pro_active");
      localStorage.removeItem("3lang_pro_key");
      isProUser = false;
      updateProUI();
      renderVocab();
      alert("⚠️ สิทธิ์การใช้งาน PRO ของคุณถูกระงับหรือถูกยกเลิกจากระบบ\n(" + (data.message || "กรุณาติดต่อแอดมิน") + ")");
    }
  } catch (err) {
    console.log("Offline mode: skipping background license check");
  }
}

// เริ่มต้นทำงานทันทีเมื่อเปิดแอปฯ
updateProUI();
loadVocabFromSheet();
verifyProStatusInBackground();
