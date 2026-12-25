
const API_URL = "https://script.google.com/macros/s/AKfycbyeda1O1hCLvK_DFquHPeHlNN5AtlySaam-28w4bpzEtuQZ_GuzpZe6ZH7T4BL3pu4M/exec";

let VOCAB_DATA = [];
let currentCategory = "all";
let searchQuery = "";
let isProUser = localStorage.getItem("3lang_pro_active") === "true";
let currentAiOptions = [];
let lastLiveHebrew = "";

// ================= ข้อมูลบทเรียนพื้นฐาน 4 ด่าน (ผ่านด่าน 80%) =================
const BASIC_STAGES = [
  {
    id: 1,
    title: "ด่าน 1: ตัวเลข & จำนวน",
    icon: "🔢",
    desc: "นับเลข 1-10, หลักสิบ, ร้อย, พัน",
    items: [
      { th: "หนึ่ง (1)", he: "אחת", read: "อา-คัต" },
      { th: "สอง (2)", he: "שתיים", read: "ชตา-ยิม" },
      { th: "สาม (3)", he: "שלוש", read: "ชา-ลอช" },
      { th: "สี่ (4)", he: "ארבע", read: "อาร์-บา" },
      { th: "ห้า (5)", he: "חמש", read: "คา-เมช" },
      { th: "สิบ (10)", he: "עשר", read: "เอ-เซอร์" },
      { th: "ยี่สิบ (20)", he: "עשרים", read: "เอส-รีม" },
      { th: "หนึ่งร้อย (100)", he: "מאה", read: "เม-อา" },
      { th: "หนึ่งพัน (1,000)", he: "אלף", read: "เอ-เลฟ" },
      { th: "เท่าไหร่ / กี่อัน", he: "כמה", read: "คา-มา" }
    ]
  },
  {
    id: 2,
    title: "ด่าน 2: วัน เดือน ปี & เวลา",
    icon: "📅",
    desc: "วันในสัปดาห์ วันนี้ พรุ่งนี้ ชั่วโมง",
    items: [
      { th: "วันอาทิตย์ (วันทำงานแรก)", he: "יום ראשון", read: "ยอม รี-ชอน" },
      { th: "วันจันทร์", he: "יום שני", read: "ยอม เช-นี" },
      { th: "วันศุกร์ (วันหยุดครึ่งวัน)", he: "יום שישי", read: "ยอม ชี-ชี" },
      { th: "วันเสาร์ (วันหยุดชาบัต)", he: "שבת", read: "ชา-บัต" },
      { th: "วันนี้", he: "היום", read: "ฮา-ยอม" },
      { th: "พรุ่งนี้", he: "מחר", read: "มา-คาร์" },
      { th: "เมื่อวาน", he: "אתמול", read: "เอต-มอล" },
      { th: "ชั่วโมง", he: "שעה", read: "ชา-อา" },
      { th: "สัปดาห์", he: "שבוע", read: "ชา-วู-อา" },
      { th: "เดือน", he: "חודש", read: "โค-เดช" }
    ]
  },
  {
    id: 3,
    title: "ด่าน 3: สัตว์ & เนื้อสัตว์",
    icon: "🐓",
    desc: "เรียกชื่อสัตว์และเนื้อสัตว์ในตลาด",
    items: [
      { th: "ไก่ / เนื้อไก่", he: "עוף", read: "โอฟ" },
      { th: "วัว / เนื้อวัว", he: "בקר", read: "บา-คาร์" },
      { th: "ปลา", he: "דג", read: "ดัก" },
      { th: "แกะ", he: "כבש", read: "เค-เวส" },
      { th: "สุนัข / หมา", he: "כלב", read: "เค-เลฟ" },
      { th: "แมว", he: "חתול", read: "คา-ตูล" },
      { th: "นก", he: "ציפור", read: "ซี-ปอร์" },
      { th: "ม้า", he: "סוס", read: "ซูส" },
      { th: "ไข่", he: "ביצה", read: "เบ-ซา" },
      { th: "นม", he: "חלב", read: "คา-ลัฟ" }
    ]
  },
  {
    id: 4,
    title: "ด่าน 4: สิ่งของ & เครื่องมือ",
    icon: "🧰",
    desc: "ของใช้รอบตัวและเครื่องมือช่าง",
    items: [
      { th: "น้ำ", he: "מים", read: "มา-ยิม" },
      { th: "ขนมปัง", he: "לחם", read: "เล-เคม" },
      { th: "เงิน", he: "כסף", read: "เค-เซฟ" },
      { th: "โทรศัพท์", he: "טלפון", read: "เท-เล-โฟน" },
      { th: "รถยนต์", he: "רכב", read: "เร-เคฟ" },
      { th: "ค้อน", he: "פטיש", read: "ปา-ติช" },
      { th: "ไขควง", he: "מברג", read: "มัฟ-เรก" },
      { th: "สว่าน", he: "מקדחה", read: "มัก-เด-คา" },
      { th: "มีด / คัตเตอร์", he: "סכין", read: "ซัค-คีน" },
      { th: "กุญแจ", he: "מפתח", read: "มัฟ-เต-อัค" }
    ]
  }
];

let currentLearnMode = "shadowing";
let activeStageId = 1;
let activeQuestionIdx = 0;
let stageCorrectCount = 0;
let stageProgress = JSON.parse(localStorage.getItem("3lang_stage_progress") || '{"unlocked":1,"passed":[]}');

const AI_SCENARIOS = {
  workshop: [
    {
      th: "หัวหน้า: เช้านี้ช่วยตัดแผ่นพลาสวูดขนาด 120x240 ซม. จำนวน 5 แผ่น แล้วเจาะรูมุมทั้ง 4 ด้านให้หน่อย",
      en: "Boss: This morning, cut 5 PVC foam boards (120x240 cm) and drill holes on all 4 corners.",
      he: "הבוקר תחתוך חמישה לוחות פי וי סי ותקדח חורים בארבע פינות",
      read: "ฮา-โบ-เกอร์ ทัค-ทอค คา-มี-ชา ลู-โคต พี-วี-ซี เว-ทิก-ดัค โค-รีม เบ-อาร์-บา พี-โนต"
    },
    [
      { th: "รับทราบครับ เดี๋ยวผมจัดการให้เสร็จก่อนเที่ยง", en: "Understood, I will finish it before noon.", he: "הבנתי אני אסיים את זה לפני הצהריים", read: "เฮ-วัน-ติ อา-นี อา-ซา-เยม เอต เซ ลิฟ-เน ฮา-ซอ-โฮ-รา-ยิม" },
      { th: "ขอโทษครับ ช่วยวัดขนาดให้ดูอีกครั้งได้ไหมครับ?", en: "Sorry, can you measure the size for me again?", he: "סליחה אפשר למדוד לי את המידה שוב", read: "สลิ-คา เอฟ-ชาร์ ลิม-โดด ลี เอต ฮา-มี-ดา ชูฟ" },
      { th: "ดอกสว่านหมดครับ ขอเบิกดอกสว่านใหม่หน่อย", en: "We are out of drill bits, I need a new one.", he: "נגמרו המקדחים צריך מקדח חדש", read: "นิก-เม-รู ฮา-มัก-เด-คีม ซา-ริค มัก-เด-อัค คา-ดัช" }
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
      { th: "ขอเนื้อไก่ 2 กิโลกรัม กับมะเขือเทศ 1 กิโลกรัมครับ", en: "I want 2 kilos of chicken and 1 kilo of tomatoes.", he: "אני רוצה שני קילו עוף וקילו עגבניות", read: "อา-นี โร-เซ ชเน คี-โล โอฟ เว-คี-โล อัก-วา-นี-โยต" },
      { th: "ทั้งหมดราคาเท่าไหร่ครับ? จ่ายบัตรเครดิตได้ไหม?", en: "How much is everything? Can I pay by card?", he: "כמה הכל עולה אפשר לשלם באשראי", read: "คา-มา ฮา-โคล โอ-เล เอฟ-ชาร์ เล-ชา-เลม บา-อัช-ไร" },
      { th: "ขอถุงพลาสติก 2 ใบ และขอใบเสร็จด้วยครับ", en: "Two plastic bags and a receipt please.", he: "אפשר שתי שקיות וקבלה בבקשה", read: "เอฟ-ชาร์ ชเต ซัค-คี-โยต เว-คา-บา-ลา บา-วา-คา-ชา" }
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
      { th: "ผมปวดหัว มีไข้ และเจ็บคอมา 2 วันแล้วครับ", en: "I have had a headache, fever, and sore throat for 2 days.", he: "כואב לי הראש יש לי חום וכאב גרון כבר יומיים", read: "โค-เอฟ ลี ฮา-โรช เยช ลี คม เว-เค-เอฟ กา-โรน ควาร์ ยอ-มา-ยิม" },
      { th: "ผมปวดหลังมากจากการยกของหนักครับ", en: "My back hurts a lot from lifting heavy things.", he: "כואב לי מאוד הגב מהרמת דברים כבדים", read: "โค-เอฟ ลี เม-ออด ฮา-กัฟ เม-ฮา-รา-มัต ดวา-รีม คเว-ดีม" },
      { th: "ผมมีประกันสุขภาพ และขอใบรับรองแพทย์หยุดงานด้วยครับ", en: "I have health insurance, and I need a medical certificate for work.", he: "יש לי ביטוח רפואי ואני צריך אישור מחלה לעבודה", read: "เยช ลี บี-ตู-อัค เร-ฟู-อี เว-อา-นี ซา-ริค อี-ชูร์ มา-คา-ลา ลา-อา-โว-ดา" }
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
      { th: "ขอบคุณครับ ช่วยอธิบายยอดหักภาษีตรงนี้ให้หน่อยได้ไหมครับ?", en: "Thank you, can you explain this tax deduction amount?", he: "תודה אפשר להסביר לי את הניכוי מס הזה", read: "โท-ดา เอฟ-ชาร์ เล-ฮัส-เบียร์ ลี เอต ฮา-นี-คุย มัส ฮา-เซ" },
      { th: "ชั่วโมงโอทีวันศุกร์ที่แล้วยังไม่เข้าครับ ช่วยเช็กให้หน่อย", en: "Overtime hours from last Friday are missing, please check.", he: "חסרות לי שעות נוספות מיום שישי שעבר תבדוק בבקשה", read: "คา-เซ-โรต ลี ชา-โอต โน-ซา-โฟต มี-ยอม ชี-ชี เช-อา-วาร์ ทิฟ-ดอค บา-วา-คา-ชา" },
      { th: "เงินเดือนโอนเข้าบัญชีธนาคารเรียบร้อยแล้ว ขอบคุณมากครับ", en: "The salary was transferred to my bank account, thank you very much.", he: "המשכורת נכנסה לחשבון הבנק תודה רבה", read: "ฮา-มัส-โค-เรต นิค-เน-ซา เล-เคช-บอน ฮา-แบงก์ โท-ดา รา-บา" }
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
  if (!("speechSynthesis" in window)) return alert("เบราว์เซอร์นี้ไม่รองรับเสียงอ่านอัตโนมัติครับ");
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

// ================= คลังคำศัพท์ =================
async function loadVocabFromSheet(forceRefresh = false) {
  const container = document.getElementById("vocabList");
  const cached = localStorage.getItem("3lang_vocab_cache");

  if (cached && !forceRefresh) {
    try { VOCAB_DATA = JSON.parse(cached); renderVocab(); } catch (e) {}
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

function setCategory(cat) {
  currentCategory = cat;
  document.querySelectorAll(".cat-btn").forEach(btn => {
    const isSelected = btn.getAttribute("data-cat") === cat;
    btn.className = isSelected
      ? "cat-btn shrink-0 px-3 py-1.5 rounded-full text-xs font-bold bg-blue-900 text-white shadow-sm"
      : "cat-btn shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold bg-white text-slate-600 border border-slate-200";
  });
  renderVocab();
}

function filterVocab() {
  searchQuery = (document.getElementById("searchInput").value || "").trim().toLowerCase();
  renderVocab();
}

function renderVocab() {
  const container = document.getElementById("vocabList");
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
  const catNames = { workshop: "🛠️ งานช่าง/โรงงาน", daily: "🛒 ชีวิตประจำวัน", medical: "🏥 โรงพยาบาล/ยา", money: "💰 เงินเดือน/เวลา" };

  let html = `<div class="text-[11px] text-slate-500 px-1 flex justify-between">
    <span>พบ ${filtered.length.toLocaleString()} รายการ ${filtered.length > 150 ? "(แสดง 150 รายการแรก)" : ""}</span>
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
            <button onclick="speakHebrewSafe('${safeHe}')" class="bg-blue-100 hover:bg-blue-200 text-blue-900 p-2.5 rounded-xl font-bold text-xs shadow-sm active:scale-95 transition">🔊 ฟัง</button>
            <button onclick="openBigScreenById('${item.id}')" class="bg-slate-100 hover:bg-slate-200 text-slate-700 p-2.5 rounded-xl text-xs font-bold active:scale-95 transition">⛶</button>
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

// ================= สลับแท็บเมนูทั้ง 4 =================
function switchTab(tab) {
  document.getElementById("vocabSection").classList.toggle("hidden", tab !== "vocab");
  document.getElementById("liveSection").classList.toggle("hidden", tab !== "live");
  document.getElementById("learnSection").classList.toggle("hidden", tab !== "learn");
  document.getElementById("aiSection").classList.toggle("hidden", tab !== "ai");

  const tabs = { vocab: "tabVocab", live: "tabLive", learn: "tabLearn", ai: "tabAI" };
  Object.keys(tabs).forEach(k => {
    const el = document.getElementById(tabs[k]);
    if (el) {
      el.className = k === tab
        ? "flex-1 py-2 text-[11px] font-bold text-blue-900 border-t-2 border-blue-900 flex flex-col items-center gap-0.5"
        : "flex-1 py-2 text-[11px] font-semibold text-slate-500 flex flex-col items-center gap-0.5";
    }
  });
  if (tab === "learn") renderLearnStages();
}

// ================= โต้ตอบสด 2 ภาษา (Speech-to-Text & Translate) =================
function startSpeechInput(lang) {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) {
    alert("อุปกรณ์นี้ไม่รองรับไมค์ในหน้าเว็บ ให้แตะในช่องพิมพ์ข้อความ แล้วกด 'รูปไมค์บนแป้นพิมพ์มือถือ' เพื่อพูดแทนได้เลยครับ");
    return;
  }

  const recognition = new SpeechRec();
  recognition.lang = lang;
  recognition.interimResults = true;
  recognition.continuous = false;

  const btnId = lang === "th-TH" ? "micThBtn" : "micHeBtn";
  const inputId = lang === "th-TH" ? "liveThaiInput" : "liveHebrewInput";
  const btn = document.getElementById(btnId);
  const inputBox = document.getElementById(inputId);
  const origHtml = btn.innerHTML;
  let finalTranscript = "";

  btn.innerHTML = `<span class="recording-pulse">🔴 กำลังฟัง...</span>`;
  inputBox.value = "";
  inputBox.placeholder = "กำลังรับเสียงพูด...";

  recognition.onresult = (event) => {
    let interim = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      if (event.results[i].isFinal) {
        finalTranscript += event.results[i][0].transcript;
      } else {
        interim += event.results[i][0].transcript;
      }
    }
    inputBox.value = finalTranscript || interim;
  };

  recognition.onerror = (e) => {
    if (e.error === "not-allowed") {
      alert("⚠️ ไมโครโฟนถูกบล็อก! กรุณากดรูปกุญแจ/ตั้งค่าข้างชื่อเว็บด้านบน แล้วเปิดอนุญาต 'ไมโครโฟน (Microphone)' ครับ");
    } else {
      alert("⚠️ รับเสียงไม่สำเร็จ (" + e.error + ") ลองกดที่ช่องพิมพ์ข้อความ แล้วใช้ปุ่มไมค์บนแป้นพิมพ์มือถือพูดแทนได้เลยครับ");
    }
  };

  recognition.onend = () => {
    btn.innerHTML = origHtml;
    inputBox.placeholder = lang === "th-TH"
      ? "กดปุ่มไมค์ด้านบนเพื่อพูด หรือพิมพ์ข้อความภาษาไทยที่นี่..."
      : "กดปุ่มไมค์สีเขียวแล้วยื่นให้คนอิสราเอลพูด...";

    if (inputBox.value.trim()) {
      if (lang === "th-TH") translateThaiToHebrewLive();
      else translateHebrewToThaiLive();
    }
  };

  try {
    recognition.start();
  } catch (err) {
    btn.innerHTML = origHtml;
  }
}

  recognition.onerror = () => alert("ไม่ได้ยินเสียงพูด กรุณากดปุ่มไมค์แล้วพูดใหม่อีกครั้งครับ");
  recognition.onend = () => { btn.innerHTML = origHtml; };
  recognition.start();
}

async function translateThaiToHebrewLive() {
  const text = (document.getElementById("liveThaiInput").value || "").trim();
  if (!text) return alert("กรุณาพูดหรือพิมพ์ข้อความภาษาไทยก่อนครับ");
  const btn = document.getElementById("btnTransTh");
  btn.textContent = "⏳ กำลังแปลภาษา...";

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=th&tl=iw&dt=t&dt=rm&q=${encodeURIComponent(text)}`;
    const res = await fetch(url);
    const data = await res.json();
    const heText = data[0].map(x => x[0]).join("");
    const translit = (data[0][1] && data[0][1][2]) ? data[0][1][2] : "";

    lastLiveHebrew = heText;
    document.getElementById("liveHeText").textContent = heText;
    document.getElementById("liveHeRead").textContent = translit ? `🗣️ คำอ่าน: ${translit}` : "🔊 กดฟังเสียงอ่านด้านล่าง";
    document.getElementById("liveHeOutputBox").classList.remove("hidden");
    speakHebrewSafe(heText);
  } catch (e) {
    alert("⚠️ ไม่สามารถแปลภาษาได้ กรุณาเช็กอินเทอร์เน็ต");
  } finally {
    btn.textContent = "🔊 แปล & อ่านออกเสียงฮิบรู";
  }
}

async function translateHebrewToThaiLive() {
  const text = (document.getElementById("liveHebrewInput").value || "").trim();
  if (!text) return alert("กรุณากดปุ่มไมค์ให้คนอิสราเอลพูดก่อนครับ");
  const btn = document.getElementById("btnTransHe");
  btn.textContent = "⏳ กำลังแปลเป็นไทย...";

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=iw&tl=th&dt=t&q=${encodeURIComponent(text)}`;
    const res = await fetch(url);
    const data = await res.json();
    const thText = data[0].map(x => x[0]).join("");

    document.getElementById("liveThText").textContent = thText;
    document.getElementById("liveThOutputBox").classList.remove("hidden");
  } catch (e) {
    alert("⚠️ ไม่สามารถแปลภาษาได้ กรุณาเช็กอินเทอร์เน็ต");
  } finally {
    btn.textContent = "🇹🇭 แปลเป็นภาษาไทยให้เราอ่าน";
  }
}

function openBigScreenFromLive() {
  const th = document.getElementById("liveThaiInput").value.trim();
  const he = document.getElementById("liveHeText").textContent.trim();
  const read = document.getElementById("liveHeRead").textContent.trim();
  if (!he) return alert("กรุณากดปุ่ม 'แปล & อ่านออกเสียงฮิบรู' ก่อนขยายหน้าจอครับ");

  document.getElementById("bigTh").textContent = th;
  document.getElementById("bigHe").textContent = he;
  document.getElementById("bigRead").textContent = read;
  document.getElementById("bigAudioBtn").onclick = () => speakHebrewSafe(he);
  document.getElementById("bigScreenModal").classList.remove("hidden");
}

// ================= เมนูเรียนพื้นฐาน & ผ่านด่าน 80% =================
function setLearnMode(mode) {
  currentLearnMode = mode;
  document.getElementById("modeShadowBtn").className = mode === "shadowing"
    ? "py-2 rounded-lg bg-blue-900 text-white shadow"
    : "py-2 rounded-lg text-slate-600";
  document.getElementById("modeQuizBtn").className = mode === "quiz"
    ? "py-2 rounded-lg bg-blue-900 text-white shadow"
    : "py-2 rounded-lg text-slate-600";
  startLearnStage(activeStageId);
}

function renderLearnStages() {
  const box = document.getElementById("stageListBox");
  const stars = document.getElementById("learnTotalStars");
  if (!box) return;

  stars.textContent = `⭐ ${stageProgress.passed.length}/${BASIC_STAGES.length} ด่าน`;

  box.innerHTML = BASIC_STAGES.map(st => {
    const isUnlocked = st.id <= stageProgress.unlocked || isProUser;
    const isPassed = stageProgress.passed.includes(st.id);
    return `
    <button onclick="${isUnlocked ? `startLearnStage(${st.id})` : `alert('กรุณาทำด่านก่อนหน้าให้ได้ 80% ขึ้นไป เพื่อปลดล็อกด่านนี้ครับ')`}"
      class="text-left p-3 rounded-2xl border transition ${isUnlocked ? 'bg-white border-blue-200 hover:border-blue-500 shadow-sm' : 'bg-slate-100 border-slate-200 opacity-60'}">
      <div class="flex justify-between items-center">
        <span class="text-xl">${st.icon}</span>
        <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${isPassed ? 'bg-emerald-100 text-emerald-800' : (isUnlocked ? 'bg-blue-100 text-blue-800' : 'bg-slate-200 text-slate-600')}">
          ${isPassed ? '✅ ผ่านแล้ว' : (isUnlocked ? '🔓 เปิดด่าน' : '🔒 ล็อก')}
        </span>
      </div>
      <p class="font-bold text-xs text-slate-900 mt-1.5">${st.title}</p>
      <p class="text-[10px] text-slate-500 mt-0.5">${st.desc}</p>
    </button>`;
  }).join("");
}

function startLearnStage(stageId) {
  activeStageId = stageId;
  activeQuestionIdx = 0;
  stageCorrectCount = 0;
  renderLearnQuestion();
}

function renderLearnQuestion() {
  const area = document.getElementById("stagePlayArea");
  const stage = BASIC_STAGES.find(s => s.id === activeStageId);
  if (!stage || !area) return;
  area.classList.remove("hidden");

  if (activeQuestionIdx >= stage.items.length) {
    const percent = Math.round((stageCorrectCount / stage.items.length) * 100);
    const passed = percent >= 80;
    if (passed) {
      if (!stageProgress.passed.includes(stage.id)) stageProgress.passed.push(stage.id);
      if (stage.id + 1 > stageProgress.unlocked) stageProgress.unlocked = stage.id + 1;
      localStorage.setItem("3lang_stage_progress", JSON.stringify(stageProgress));
      renderLearnStages();
    }

    area.innerHTML = `
    <div class="text-center p-4 rounded-2xl ${passed ? 'bg-emerald-50 border border-emerald-200' : 'bg-amber-50 border border-amber-200'} space-y-2">
      <p class="text-3xl">${passed ? '🏆' : '💪'}</p>
      <h3 class="font-extrabold text-base ${passed ? 'text-emerald-900' : 'text-amber-900'}">
        ${passed ? 'ยินดีด้วย! คุณผ่านด่านนี้แล้ว' : 'ยังไม่ผ่านเกณฑ์ 80% ลองอีกครั้งนะ!'}
      </h3>
      <p class="text-sm font-bold text-slate-700">คะแนนของคุณ: <span class="text-lg text-blue-900">${percent}%</span> (${stageCorrectCount}/${stage.items.length} ข้อ)</p>
      <div class="flex gap-2 pt-2">
        <button onclick="startLearnStage(${stage.id})" class="flex-1 bg-white border border-slate-300 text-slate-800 font-bold py-2 rounded-xl text-xs">🔄 ฝึกด่านนี้อีกครั้ง</button>
        ${passed && stage.id < BASIC_STAGES.length ? `<button onclick="startLearnStage(${stage.id + 1})" class="flex-1 bg-blue-900 text-white font-bold py-2 rounded-xl text-xs">➡️ ไปด่านถัดไป</button>` : ''}
      </div>
    </div>`;
    return;
  }

  const item = stage.items[activeQuestionIdx];
  const safeHe = item.he.replace(/'/g, "\\'");

  if (currentLearnMode === "shadowing") {
    area.innerHTML = `
    <div class="space-y-3">
      <div class="flex justify-between text-[11px] font-bold text-slate-500">
        <span>${stage.title} • โหมด Shadowing</span>
        <span>ข้อ ${activeQuestionIdx + 1}/${stage.items.length} (ถูก ${stageCorrectCount})</span>
      </div>
      <div class="bg-blue-50 border border-blue-200 rounded-2xl p-4 text-center space-y-1.5">
        <p class="text-xs font-bold text-slate-600">${item.th}</p>
        <p dir="rtl" class="text-3xl font-extrabold text-blue-950">${item.he}</p>
        <p class="text-sm font-bold text-amber-700">🗣️ อ่านว่า: ${item.read}</p>
        <button onclick="speakHebrewSafe('${safeHe}')" class="mt-1 inline-flex items-center gap-1 bg-blue-200 text-blue-950 font-bold text-xs px-3 py-1.5 rounded-full">
          🔊 ฟังเสียงต้นฉบับ
        </button>
      </div>
      <button onclick="checkShadowingSpeech()" id="shadowMicBtn" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3 rounded-xl text-sm shadow">
        🎤 กดไมค์แล้วพูดตาม (Shadowing)
      </button>
      <div id="shadowFeedback" class="hidden text-center text-xs p-2.5 rounded-xl font-bold"></div>
      <div class="flex gap-2">
        <button onclick="markShadowPass(true)" class="flex-1 bg-slate-100 hover:bg-emerald-100 text-slate-700 font-bold py-2 rounded-xl text-xs">✅ พูดได้คล่องแล้ว (นับคะแนน)</button>
        <button onclick="markShadowPass(false)" class="flex-1 bg-slate-100 text-slate-500 font-bold py-2 rounded-xl text-xs">⏭️ ข้ามข้อนี้</button>
      </div>
    </div>`;
    speakHebrewSafe(item.he);
  } else {
    // โหมดฟังเสียงจับคู่คำ
    const wrongPool = stage.items.filter((_, idx) => idx !== activeQuestionIdx);
    const shuffledWrong = wrongPool.sort(() => 0.5 - Math.random()).slice(0, 3);
    const choices = [...shuffledWrong, item].sort(() => 0.5 - Math.random());

    area.innerHTML = `
    <div class="space-y-3">
      <div class="flex justify-between text-[11px] font-bold text-slate-500">
        <span>${stage.title} • ฟังเสียงจับคู่คำ</span>
        <span>ข้อ ${activeQuestionIdx + 1}/${stage.items.length} (ถูก ${stageCorrectCount})</span>
      </div>
      <div class="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-center space-y-2">
        <p class="text-xs font-bold text-amber-900">กดปุ่มลำโพง แล้วเลือกคำแปลภาษาไทยที่ถูกต้อง</p>
        <button onclick="speakHebrewSafe('${safeHe}')" class="bg-amber-400 hover:bg-amber-500 text-blue-950 font-extrabold text-sm px-5 py-2.5 rounded-full shadow">
          🔊 กดฟังเสียงภาษาฮิบรู
        </button>
      </div>
      <div class="grid grid-cols-1 gap-2">
        ${choices.map(ch => `
          <button onclick="answerQuizChoice('${ch.th.replace(/'/g, "\\'")}')" class="w-full text-left bg-slate-50 hover:bg-blue-50 border border-slate-200 p-3 rounded-xl text-xs font-bold text-slate-800 transition">
            ${ch.th}
          </button>
        `).join("")}
      </div>
    </div>`;
    speakHebrewSafe(item.he);
  }
}

function checkShadowingSpeech() {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) return alert("เบราว์เซอร์นี้ไม่รองรับไมค์ตรวจเสียง สามารถกดปุ่ม 'พูดได้คล่องแล้ว' ด้านล่างเพื่อฝึกด้วยตนเองได้ครับ");

  const stage = BASIC_STAGES.find(s => s.id === activeStageId);
  const targetItem = stage.items[activeQuestionIdx];
  const btn = document.getElementById("shadowMicBtn");
  const fb = document.getElementById("shadowFeedback");

  const recognition = new SpeechRec();
  recognition.lang = "he-IL";
  btn.innerHTML = `<span class="recording-pulse">🔴 กำลังฟังเสียงฮิบรูของคุณ...</span>`;

  recognition.onresult = (event) => {
    const spoken = event.results[0][0].transcript.trim();
    const targetClean = targetItem.he.replace(/[^\u0590-\u05FF\s]/g, "").trim();
    const isMatch = spoken.includes(targetClean) || targetClean.includes(spoken);

    fb.classList.remove("hidden");
    if (isMatch) {
      fb.className = "text-center text-xs p-2.5 rounded-xl font-bold bg-emerald-100 text-emerald-900";
      fb.innerHTML = `🎉 ยอดเยี่ยม! สำเนียงเป๊ะมาก (ระบบได้ยิน: "${spoken}")`;
      setTimeout(() => markShadowPass(true), 1200);
    } else {
      fb.className = "text-center text-xs p-2.5 rounded-xl font-bold bg-amber-100 text-amber-900";
      fb.innerHTML = `⚠️ ระบบได้ยินว่า "${spoken}" ลองกดฟังเสียงต้นฉบับแล้วพูดใหม่อีกครั้งครับ`;
    }
  };
  recognition.onerror = () => alert("ไม่ได้ยินเสียงพูด กรุณากดไมค์แล้วพูดให้ชัดเจนอีกครั้งครับ");
  recognition.onend = () => { btn.textContent = "🎤 กดไมค์แล้วพูดตาม (Shadowing)"; };
  recognition.start();
}

function markShadowPass(isCorrect) {
  if (isCorrect) stageCorrectCount++;
  activeQuestionIdx++;
  renderLearnQuestion();
}

function answerQuizChoice(selectedTh) {
  const stage = BASIC_STAGES.find(s => s.id === activeStageId);
  const targetItem = stage.items[activeQuestionIdx];
  if (selectedTh === targetItem.th) {
    stageCorrectCount++;
  } else {
    alert(`❌ ยังไม่ถูกครับ คำนี้แปลว่า "${targetItem.th}" (${targetItem.read})`);
  }
  activeQuestionIdx++;
  renderLearnQuestion();
}

// ================= ฝึกกับ AI =================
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

// ================= ระบบจัดการสิทธิ์ PRO & ข้อมูลผู้พัฒนา =================
function openDevModal() { document.getElementById("devModal").classList.remove("hidden"); }
function closeDevModal() { document.getElementById("devModal").classList.add("hidden"); }
function copyLineId() {
  navigator.clipboard.writeText("immaxoop");
  alert("คัดลอก LINE ID: immaxoop เรียบร้อยแล้ว!");
}

function updateProUI() {
  const badge = document.getElementById("statusBadge");
  const btn = document.getElementById("proBtn");
  const savedKey = localStorage.getItem("3lang_pro_key") || "TEST-PRO";
  if (isProUser && badge && btn) {
    badge.textContent = `PRO ★ ${savedKey}`;
    badge.className = "text-xs bg-amber-400 text-blue-950 px-3 py-1 rounded-full font-bold shadow";
    btn.classList.add("hidden");
  } else if (badge && btn) {
    badge.textContent = "ฟรี";
    badge.className = "text-xs bg-blue-800 px-2 py-0.5 rounded text-blue-200";
    btn.classList.remove("hidden");
  }
}

function openProModal() { document.getElementById("proModal").classList.remove("hidden"); }
function closeProModal() { document.getElementById("proModal").classList.add("hidden"); }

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

function closeBigScreen() { document.getElementById("bigScreenModal").classList.add("hidden"); }
function handleInstallClick() { document.getElementById("installGuideModal").classList.remove("hidden"); }

function switchProTab(tab) {
  const isReg = tab === "register";
  document.getElementById("proRegisterSection").classList.toggle("hidden", !isReg);
  document.getElementById("proActivateSection").classList.toggle("hidden", isReg);
  document.getElementById("tabBtnRegister").className = isReg ? "py-2 rounded-lg bg-blue-900 text-white shadow" : "py-2 rounded-lg text-slate-600";
  document.getElementById("tabBtnActivate").className = !isReg ? "py-2 rounded-lg bg-blue-900 text-white shadow" : "py-2 rounded-lg text-slate-600";
}

function compressImageToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxW = 1200;
        const scale = img.width > maxW ? maxW / img.width : 1;
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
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

updateProUI();
loadVocabFromSheet();
verifyProStatusInBackground();
