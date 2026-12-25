// ==========================================
// 1. ตั้งค่า API เชื่อมต่อ Google Sheets
// ==========================================
const API_URL = "https://script.google.com/macros/s/AKfycbyeda1O1hCLvK_DFquHPeHlNN5AtlySaam-28w4bpzEtuQZ_GuzpZe6ZH7T4BL3pu4M/exec";

const CATEGORIES = [
  { id: "all", name: "ทั้งหมด (36)" },
  { id: "workshop", name: "งานช่าง/โรงงาน" },
  { id: "daily", name: "ชีวิตประจำวัน" },
  { id: "medical", name: "โรงพยาบาล/ฉุกเฉิน" },
  { id: "money", name: "การเงิน/เอกสาร" }
];

// ==========================================
// 2. คลังคำศัพท์และประโยค 3 ภาษา (36 ประโยค)
// ==========================================
const VOCAB_DATA = [
  // --- หมวดงานช่าง / โรงงาน (Workshop) ---
  {
    id: "w01", category: "workshop", tier: "free",
    th: "ระวัง! อันตราย",
    en: "Watch out! Danger",
    he: "תזהר סכנה",
    he_read: "ติซ-ซา-เฮร์ ซัค-คา-นา",
    note: "ใช้ตะโกนเตือนเพื่อนร่วมงานเมื่อมีของหล่นหรือเครื่องจักรทำงาน"
  },
  {
    id: "w02", category: "workshop", tier: "free",
    th: "เสร็จเรียบร้อยแล้วครับ",
    en: "I finished, it is ready",
    he: "סיימתי זה מוכן",
    he_read: "ซิ-ยัม-ติ เซ มู-คัน",
    note: "ซิ-ยัม-ติ (ฉันทำเสร็จแล้ว) / เซ มู-คัน (อันนี้พร้อมแล้ว)"
  },
  {
    id: "w03", category: "workshop", tier: "free",
    th: "ขอเวลาสักครู่ครับ / รอเดี๋ยว",
    en: "Just a moment please",
    he: "רגע בבקשה",
    he_read: "เร-กา บา-วา-คา-ชา",
    note: "ใช้บอกหัวหน้างานหรือเพื่อนร่วมงานให้รอแป๊บหนึ่ง"
  },
  {
    id: "w04", category: "workshop", tier: "pro",
    th: "ช่วยจับตรงนี้ให้หน่อย",
    en: "Hold this for me please",
    he: "תחזיק פה רגע",
    he_read: "ทัค-ซิค โป เร-กา",
    note: "ใช้ตอนยกแผ่นพลาสวูด อะคริลิก หรือประกอบชิ้นงานขนาดใหญ่"
  },
  {
    id: "w05", category: "workshop", tier: "pro",
    th: "ขนาดเท่าไหร่? (กว้าง x ยาว)",
    en: "What is the size?",
    he: "מה המידה",
    he_read: "มา ฮา-มี-ดา",
    note: "ใช้ถามขนาดชิ้นงานหรือขนาดตัด"
  },
  {
    id: "w06", category: "workshop", tier: "pro",
    th: "อันนี้เสีย / ใช้งานไม่ได้",
    en: "This is broken / not working",
    he: "זה מקולקל לא עובד",
    he_read: "เซ เม-คุล-คัล โล โอ-เวด",
    note: "ใช้แจ้งหัวหน้างานเมื่อเครื่องมือหรือไฟ LED เสีย"
  },
  {
    id: "w07", category: "workshop", tier: "pro",
    th: "สว่าน / ไขควง / คัตเตอร์ / ตลับเมตร",
    en: "Drill / Screwdriver / Cutter / Tape measure",
    he: "מקדחה מברג סכין יפנית מטר",
    he_read: "มัก-เด-คา / มัฟ-เรก / ซัค-คีน ยา-ปา-นิต / เม-เตอร์",
    note: "คำศัพท์เครื่องมือช่างพื้นฐานที่ใช้หยิบจับทุกวันในโรงงาน"
  },
  {
    id: "w08", category: "workshop", tier: "pro",
    th: "กาวร้อน / กาวซิลิโคน / เทปกาว",
    en: "Super glue / Silicone / Tape",
    he: "דבק מהיר סיליקון סלוטייפ",
    he_read: "เด-เวค มา-เฮียร์ / ซี-ลี-โคน / เซ-โล-เทป",
    note: "ศัพท์วัสดุงานประกอบป้ายและงานช่างทั่วไป"
  },
  {
    id: "w09", category: "workshop", tier: "pro",
    th: "ตัดตามเส้นนี้ใช่ไหมครับ?",
    en: "Cut along this line, right?",
    he: "לחתוך לפי הקו הזה",
    he_read: "ลัค-ทอค เล-ฟี ฮา-คัฟ ฮา-เซ",
    note: "ใช้ถามย้ำเพื่อความชัวร์ก่อนลงมือตัดชิ้นงาน"
  },
  {
    id: "w10", category: "workshop", tier: "pro",
    th: "ยกไปวางไว้ที่ไหนครับ?",
    en: "Where should I put this?",
    he: "איפה לשים את זה",
    he_read: "เอ-โฟ ลา-ซีม เอต เซ",
    note: "ใช้ถามจุดวางของหรือจุดโหลดสินค้าขึ้นรถ"
  },
  {
    id: "w11", category: "workshop", tier: "pro",
    th: "พักเบรกกินข้าว / พักดื่มน้ำ",
    en: "Lunch break / Water break",
    he: "הפסקת אוכל",
    he_read: "ฮัฟ-ซา-คัท โอ-เคล",
    note: "ใช้ถามหรือแจ้งเวลาพักเบรก"
  },
  {
    id: "w12", category: "workshop", tier: "pro",
    th: "เข้าใจแล้วครับ / ไม่เข้าใจ ช่วยอธิบายอีกที",
    en: "I understand / I don't understand",
    he: "הבנתי לא הבנתי",
    he_read: "เฮ-วัน-ติ (เข้าใจ) / โล เฮ-วัน-ติ (ไม่เข้าใจ)",
    note: "ประโยคสำคัญมาก ใช้บอกหัวหน้างานให้ชัดเจนเพื่อกันทำงานพลาด"
  },

  // --- หมวดชีวิตประจำวัน (Daily Life) ---
  {
    id: "d01", category: "daily", tier: "free",
    th: "อันนี้ราคาเท่าไหร่?",
    en: "How much is this?",
    he: "כמה זה עולה",
    he_read: "คา-มา เซ โอ-เล",
    note: "ใช้ถามราคาสินค้าในร้านค้าหรือตลาด"
  },
  {
    id: "d02", category: "daily", tier: "free",
    th: "สวัสดี / ขอบคุณมาก / ขอโทษครับ",
    en: "Hello / Thank you / Excuse me",
    he: "שלום תודה רבה סליחה",
    he_read: "ชา-โลม / โท-ดา รา-บา / สลิ-คา",
    note: "3 คำพื้นฐานที่ใช้ทักทายและขอบคุณคนท้องถิ่นได้ทุกที่"
  },
  {
    id: "d03", category: "daily", tier: "pro",
    th: "ขอถุงพลาสติกใส่ของหน่อยครับ",
    en: "Plastic bag please",
    he: "אפשר שקית בבקשה",
    he_read: "เอฟ-ชาร์ ซัค-คีต บา-วา-คา-ชา",
    note: "ในอิสราเอลซูเปอร์มาร์เก็ตมักไม่หยิบถุงให้เอง ต้องขอตรงแคชเชียร์"
  },
  {
    id: "d04", category: "daily", tier: "pro",
    th: "จ่ายเงินสด / จ่ายบัตร",
    en: "Pay by cash / Pay by card",
    he: "מזומן אשראי",
    he_read: "เม-ซู-มัน (เงินสด) / อัช-ไร (บัตร)",
    note: "ใช้ตอบพนักงานเก็บเงินเวลาคิดเงินหน้าเคาน์เตอร์"
  },
  {
    id: "d05", category: "daily", tier: "pro",
    th: "ห้องน้ำอยู่ทางไหนครับ?",
    en: "Where is the restroom?",
    he: "איפה השירותים",
    he_read: "เอ-โฟ ฮา-เช-รู-ทีม",
    note: "ใช้ถามทางไปห้องน้ำตามห้าง ปั๊มน้ำมัน หรือสถานที่ราชการ"
  },
  {
    id: "d06", category: "daily", tier: "pro",
    th: "รถบัสคันนี้ไป... ใช่ไหมครับ?",
    en: "Does this bus go to...?",
    he: "האוטובוס הזה מגיע ל",
    he_read: "ฮา-ออ-โต-บุส ฮา-เซ มา-กี-อา เล...",
    note: "ตามด้วยชื่อเมืองหรือสถานี เช่น เทลอาวีฟ (Tel Aviv)"
  },
  {
    id: "d07", category: "daily", tier: "pro",
    th: "ขอเติมเงินโทรศัพท์ / อินเทอร์เน็ต",
    en: "Top up phone / Internet",
    he: "להטעין טלפון אינטרנט",
    he_read: "เล-ฮัต-อีน เท-เล-โฟน / อิน-เตอร์-เน็ต",
    note: "ใช้เวลาไปร้านมือถือเพื่อเติมเน็ตหรือค่าโทร"
  },
  {
    id: "d08", category: "daily", tier: "pro",
    th: "น้ำดื่ม / ข้าว / เนื้อไก่ / ไข่",
    en: "Water / Rice / Chicken / Eggs",
    he: "מים אורז עוף ביצים",
    he_read: "มา-ยิม / โอ-เรซ / โอฟ / เบ-ซิม",
    note: "คำศัพท์ของกินพื้นฐานเวลาเดินหาซื้อของในซูเปอร์มาร์เก็ต"
  },

  // --- หมวดโรงพยาบาล / ฉุกเฉิน (Medical & Emergency) ---
  {
    id: "m01", category: "medical", tier: "free",
    th: "ช่วยด้วย! เกิดอุบัติเหตุ",
    en: "Help! There is an accident",
    he: "הצילו יש תאונה",
    he_read: "ฮัต-ซี-ลู เยช เท-อู-นา",
    note: "ใช้ตะโกนขอความช่วยเหลือในกรณีฉุกเฉินเร่งด่วน"
  },
  {
    id: "m02", category: "medical", tier: "pro",
    th: "ฉันปวดหัวและมีไข้",
    en: "I have a headache and a fever",
    he: "כואב לי הראש ויש לי חום",
    he_read: "โค-เอฟ ลี ฮา-โรช เว-เยช ลี คม",
    note: "ใช้บอกอาการเบื้องต้นที่ร้านขายยาหรือคลินิก"
  },
  {
    id: "m03", category: "medical", tier: "pro",
    th: "ฉันปวดหลัง / ปวดฟัน / ปวดท้อง",
    en: "Back pain / Toothache / Stomachache",
    he: "כואב לי הגב השיניים הבטן",
    he_read: "โค-เอฟ ลี ฮา-กัฟ (หลัง) / ฮา-ชี-นา-ยิม (ฟัน) / ฮา-เบ-เทน (ท้อง)",
    note: "ใช้คำว่า โค-เอฟ ลี (ฉันเจ็บ/ปวด) แล้วตามด้วยอวัยวะ"
  },
  {
    id: "m04", category: "medical", tier: "pro",
    th: "ขอยาแก้ปวด / ยาลดไข้",
    en: "Painkiller / Fever medicine",
    he: "תרופה נגד כאבים וחום",
    he_read: "ทรู-ฟา เน-เกด เค-เอ-วีม เว-คม",
    note: "ยื่นให้เภสัชกรในร้านขายยา (Super-Pharm) อ่านได้ทันที"
  },
  {
    id: "m05", category: "medical", tier: "pro",
    th: "ฉันมีประกันสุขภาพ",
    en: "I have health insurance",
    he: "יש לי ביטוח רפואי",
    he_read: "เยช ลี บี-ตู-อัค เร-ฟู-อี",
    note: "ใช้ยื่นพร้อมบัตรประกันหรือพาสปอร์ตเวลาไปหาหมอ"
  },
  {
    id: "m06", category: "medical", tier: "pro",
    th: "ฉันแพ้ยา",
    en: "I am allergic to medication",
    he: "אני אלרגי לתרופות",
    he_read: "อา-นี อัล-เลอร์-กี เล-ทรู-โฟต",
    note: "ประโยคสำคัญมากสำหรับแจ้งหมอหรือเภสัชกรก่อนรับยา"
  },
  {
    id: "m07", category: "medical", tier: "pro",
    th: "ฉันต้องการใบรับรองแพทย์ (หยุดงาน)",
    en: "I need a medical certificate",
    he: "אני צריך אישור מחלה",
    he_read: "อา-นี ซา-ริค อี-ชูร์ มา-คา-ลา",
    note: "ใช้ขอใบรับรองแพทย์เพื่อนำไปยื่นลางานกับนายจ้าง"
  },
  {
    id: "m08", category: "medical", tier: "pro",
    th: "มีดบาด / แผลไฟไหม้ / ขอยาทาแผล",
    en: "Cut / Burn / Antiseptic cream",
    he: "חתך כוויה משחה לפצע",
    he_read: "คา-ทัค (บาด) / คา-วี-ยา (ไหม้) / มิช-คา เล-เป-ซา (ยาทาแผล)",
    note: "ใช้เวลาเกิดแผลเล็กน้อยจากการทำงาน"
  },

  // --- หมวดการเงิน / เอกสาร (Money & Documents) ---
  {
    id: "f01", category: "money", tier: "free",
    th: "สลิปเงินเดือน (ทลุช)",
    en: "Payslip",
    he: "תלוש משכורת",
    he_read: "ทลุช มัส-โค-เรต",
    note: "เอกสารสำคัญสำหรับเช็กรายได้ ชั่วโมงโอที และภาษี"
  },
  {
    id: "f02", category: "money", tier: "pro",
    th: "ฉันต้องการโอนเงินกลับประเทศไทย",
    en: "I want to transfer money to Thailand",
    he: "אני רוצה להעביר כסף לתאילנד",
    he_read: "อา-นี โร-เซ เล-ฮา-เวียร์ เค-เซฟ เล-ไท-ลันด์",
    note: "ใช้ติดต่อเคาน์เตอร์โอนเงินหรือไปรษณีย์"
  },
  {
    id: "f03", category: "money", tier: "pro",
    th: "เงินเดือนเข้าวันไหนครับ?",
    en: "When is payday?",
    he: "מתי נכנסת המשכורת",
    he_read: "มา-ไท นิค-เน-เซต ฮา-มัส-โค-เรต",
    note: "ใช้ถามฝ่ายบุคคลหรือนายจ้างเรื่องวันจ่ายเงินเดือน"
  },
  {
    id: "f04", category: "money", tier: "pro",
    th: "เดือนนี้ทำโอทีกี่ชั่วโมงครับ?",
    en: "How many overtime hours this month?",
    he: "כמה שעות נוספות עבדתי",
    he_read: "คา-มา ชา-โอต โน-ซา-โฟต อา-วัด-ติ",
    note: "ใช้เช็กจำนวนชั่วโมงล่วงเวลา (โอที) กับหัวหน้างาน"
  },
  {
    id: "f05", category: "money", tier: "pro",
    th: "ขอเบิกเงินล่วงหน้าได้ไหมครับ?",
    en: "Can I get a salary advance?",
    he: "אפשר לקבל מקדמה",
    he_read: "เอฟ-ชาร์ เล-คา-เบล มัก-ดา-มา",
    note: "ใช้ขอเบิกเงินล่วงหน้าในกรณีจำเป็น"
  },
  {
    id: "f06", category: "money", tier: "pro",
    th: "พาสปอร์ต / วีซ่า / ใบอนุญาตทำงาน",
    en: "Passport / Visa / Work permit",
    he: "דרכון ויזה אשרת עבודה",
    he_read: "ดาร์-โคน / วี-ซา / อัช-รัต อา-โว-ดา",
    note: "คำศัพท์เอกสารสำคัญประจำตัวในต่างประเทศ"
  },
  {
    id: "f07", category: "money", tier: "pro",
    th: "ขอเปลี่ยนเงินดอลลาร์เป็นเงินเชเกล",
    en: "Exchange Dollars to Shekels",
    he: "להחליף דולר לשקל",
    he_read: "เล-ฮัค-ลีฟ ดอล-ลาร์ เล-เช-เคล",
    note: "ใช้เวลาไปร้านแลกเงิน (Change)"
  },
  {
    id: "f08", category: "money", tier: "pro",
    th: "พรุ่งนี้ขอหยุดงาน 1 วันครับ",
    en: "I request 1 day off tomorrow",
    he: "מחר אני מבקש יום חופש",
    he_read: "มา-คาร์ อา-นี เม-วา-เคช ยอม โค-เฟช",
    note: "ใช้แจ้งลางานล่วงหน้ากับหัวหน้างาน"
  }
];

let currentCategory = "all";
let searchQuery = "";
let isProUser = localStorage.getItem("3lang_pro_active") === "true";
let currentAudio = null;

// สร้างหรือดึงรหัสประจำเครื่อง (Device ID) เพื่อจำกัดสิทธิ์ 1 รหัสใช้ได้ 2 เครื่อง
function getDeviceId() {
  let devId = localStorage.getItem("hebrew_app_device_id");
  if (!devId) {
    devId = "DEV-" + Math.random().toString(36).substring(2, 10).toUpperCase();
    localStorage.setItem("hebrew_app_device_id", devId);
  }
  return devId;
}

document.addEventListener("DOMContentLoaded", () => {
  updateProUI();
  renderCategories();
  renderVocab();
  document.getElementById("searchInput").addEventListener("input", (e) => {
    searchQuery = e.target.value.toLowerCase().trim();
    renderVocab();
  });
});

// ==========================================
// 3. ระบบสลับแท็บเมนู
// ==========================================
function switchTab(tabName) {
  ["vocab", "realtime", "ai"].forEach(t => {
    document.getElementById(`tab-${t}`).classList.add("hidden");
    const nav = document.getElementById(`nav-${t}`);
    nav.className = "py-2.5 flex flex-col items-center justify-center text-slate-500";
  });

  document.getElementById(`tab-${tabName}`).classList.remove("hidden");
  const activeNav = document.getElementById(`nav-${tabName}`);
  activeNav.className = "py-2.5 flex flex-col items-center justify-center text-blue-700 font-bold border-t-2 border-blue-700";

  document.getElementById("vocabHeaderTools").style.display = (tabName === "vocab") ? "block" : "none";
}

// ==========================================
// 4. ระบบเล่นเสียงฮิบรู (รองรับแท็บเล็ต Huawei และทุกอุปกรณ์)
// ==========================================
function speakHebrewSafe(text) {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }

  const voices = window.speechSynthesis ? window.speechSynthesis.getVoices() : [];
  const hebrewVoice = voices.find(v => v.lang.includes('he') || v.lang.includes('iw'));

  if (hebrewVoice) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = hebrewVoice;
    utterance.lang = hebrewVoice.lang;
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
    return;
  }

  const fallbackUrl = `https://api.streamelements.com/kappa/v2/speech?voice=Carmit&text=${encodeURIComponent(text)}`;
  currentAudio = new Audio(fallbackUrl);
  
  currentAudio.play().catch(() => {
    const googleUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=dict-chrome-ex&tl=he&q=${encodeURIComponent(text)}`;
    currentAudio = new Audio(googleUrl);
    currentAudio.play().catch(() => {
      alert("อุปกรณ์นี้ไม่รองรับเสียงฮิบรูอัตโนมัติ แนะนำให้เปิดผ่านมือถือหรือติดตั้ง Google TTS");
    });
  });
}

function speakEnglish(text) {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  }
}

// ==========================================
// 5. แสดงผลคลังคำศัพท์
// ==========================================
function renderCategories() {
  const container = document.getElementById("categoryTabs");
  container.innerHTML = CATEGORIES.map(cat => `
    <button onclick="selectCategory('${cat.id}')" 
      class="px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${
        currentCategory === cat.id ? "bg-amber-400 text-slate-900 font-bold shadow" : "bg-blue-900/80 text-blue-100"
      }">
      ${cat.name}
    </button>
  `).join("");
}

function selectCategory(catId) {
  currentCategory = catId;
  renderCategories();
  renderVocab();
}

function renderVocab() {
  const container = document.getElementById("tab-vocab");
  const filtered = VOCAB_DATA.filter(item => {
    const matchCat = currentCategory === "all" || item.category === currentCategory;
    const matchSearch = item.th.toLowerCase().includes(searchQuery) || 
                        item.en.toLowerCase().includes(searchQuery) || 
                        item.he_read.toLowerCase().includes(searchQuery);
    return matchCat && matchSearch;
  });

  if (filtered.length === 0) {
    container.innerHTML = `<div class="text-center py-10 text-slate-400 text-sm">ไม่พบคำศัพท์ที่ค้นหา ลองใช้คำอื่นดูนะครับ</div>`;
    return;
  }

  container.innerHTML = filtered.map(item => {
    const isLocked = item.tier === "pro" && !isProUser;
    if (isLocked) {
      return `
        <div onclick="openProModal()" class="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 cursor-pointer">
          <div class="flex justify-between items-center mb-2">
            <span class="text-base font-bold text-slate-800">${item.th}</span>
            <span class="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-md">🔒 เฉพาะ Pro</span>
          </div>
          <div class="blur-[4px] select-none opacity-60">
            <p class="text-lg font-bold text-blue-900">משפט לדוגמה נעול</p>
            <p class="text-xs text-slate-600">คำอ่านภาษาไทยสำหรับสมาชิก Pro</p>
          </div>
          <p class="text-xs text-blue-600 font-semibold text-center mt-2">แตะเพื่อปลดล็อก →</p>
        </div>
      `;
    }

    return `
      <div class="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 space-y-2.5">
        <div class="flex justify-between items-start gap-2">
          <h3 class="text-base font-bold text-slate-800">${item.th}</h3>
          <button onclick='openBigScreen(${JSON.stringify(item)})' class="text-slate-500 bg-slate-100 px-2 py-1 rounded-lg text-xs">⛶ จอใหญ่</button>
        </div>
        <div class="bg-blue-50/70 rounded-xl p-3 border border-blue-100 flex justify-between items-center">
          <div>
            <p class="text-xl font-bold text-blue-950" dir="rtl">${item.he}</p>
            <p class="text-sm font-semibold text-amber-700 mt-0.5">อ่านว่า: "${item.he_read}"</p>
          </div>
          <button onclick="speakHebrewSafe('${item.he}')" class="bg-blue-600 active:scale-95 text-white w-11 h-11 rounded-full flex items-center justify-center shadow-md shrink-0">🔊</button>
        </div>
        <div class="flex justify-between items-center px-1">
          <p class="text-sm font-medium text-slate-600">🇬🇧 ${item.en}</p>
          <button onclick="speakEnglish('${item.en}')" class="text-xs text-blue-600 font-semibold">ฟังอังกฤษ</button>
        </div>
        <p class="text-[11px] text-slate-500 bg-slate-50 px-2.5 py-1.5 rounded-lg">💡 ${item.note}</p>
      </div>
    `;
  }).join("");
}

// ==========================================
// 6. ฟีเจอร์โต้ตอบแบบเรียลไทม์
// ==========================================
async function translateRealtime() {
  const thText = document.getElementById("rtInput").value.trim();
  if (!thText) return alert("กรุณาพิมพ์หรือพูดข้อความภาษาไทยก่อนครับ");

  const resBox = document.getElementById("rtResultBox");
  const heEl = document.getElementById("rtHeText");
  const enEl = document.getElementById("rtEnText");

  resBox.classList.remove("hidden");
  heEl.textContent = "กำลังแปลภาษา...";
  enEl.textContent = "";

  try {
    const [resHe, resEn] = await Promise.all([
      fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=th&tl=iw&dt=t&q=${encodeURIComponent(thText)}`).then(r => r.json()),
      fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=th&tl=en&dt=t&q=${encodeURIComponent(thText)}`).then(r => r.json())
    ]);

    const heTranslated = resHe[0].map(x => x[0]).join("");
    const enTranslated = resEn[0].map(x => x[0]).join("");

    heEl.textContent = heTranslated;
    enEl.textContent = `🇬🇧 อังกฤษ: ${enTranslated}`;
    speakHebrewSafe(heTranslated);
  } catch (e) {
    heEl.textContent = "ไม่สามารถเชื่อมต่อระบบแปลภาษาได้ กรุณาเช็กอินเทอร์เน็ต";
  }
}

function startVoiceInput(lang) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) return alert("เบราว์เซอร์นี้ไม่รองรับการพิมพ์ด้วยเสียง");

  const recognition = new SpeechRecognition();
  recognition.lang = lang;
  const btn = document.getElementById("micBtn");
  btn.textContent = "🔴 กำลังฟัง... พูดได้เลย";

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    document.getElementById("rtInput").value = transcript;
    btn.textContent = "🎤 กดพูดภาษาไทย";
    translateRealtime();
  };
  recognition.onerror = () => { btn.textContent = "🎤 กดพูดภาษาไทย"; };
  recognition.start();
}

function startHebrewToThai() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) return alert("เบราว์เซอร์นี้ไม่รองรับการรับเสียง");

  const recognition = new SpeechRecognition();
  recognition.lang = "he-IL";
  const box = document.getElementById("heToThResult");
  box.classList.remove("hidden");
  box.innerHTML = `<p class="text-amber-700 font-bold">🔴 กำลังฟังเสียงภาษาฮิบรู...</p>`;

  recognition.onresult = async (event) => {
    const heSpoken = event.results[0][0].transcript;
    const resTh = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=iw&tl=th&dt=t&q=${encodeURIComponent(heSpoken)}`).then(r => r.json());
    const thMeaning = resTh[0].map(x => x[0]).join("");
    box.innerHTML = `
      <p class="text-slate-500 text-right" dir="rtl">${heSpoken}</p>
      <p class="text-sm font-bold text-blue-900">
