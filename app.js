// ==========================================
// 1. ฐานข้อมูลคำศัพท์ (แก้ไขคำอ่านและแยกเสียงให้ชัดเจน)
// ==========================================
const CATEGORIES = [
  { id: "all", name: "ทั้งหมด" },
  { id: "workshop", name: "งานช่าง/โรงงาน" },
  { id: "daily", name: "ชีวิตประจำวัน" },
  { id: "medical", name: "โรงพยาบาล/ฉุกเฉิน" },
  { id: "money", name: "การเงิน/เอกสาร" }
];

const VOCAB_DATA = [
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
    id: "w03", category: "workshop", tier: "pro",
    th: "ช่วยจับตรงนี้ให้หน่อย",
    en: "Hold this for me please",
    he: "תחזיק פה רגע",
    he_read: "ทัค-ซิค โป เร-กา",
    note: "ใช้ตอนยกแผ่นพลาสวูด อะคริลิก หรือประกอบชิ้นงานขนาดใหญ่"
  },
  {
    id: "w04", category: "daily", tier: "free",
    th: "อันนี้ราคาเท่าไหร่?",
    en: "How much is this?",
    he: "כמה זה עולה",
    he_read: "คา-มา เซ โอ-เล",
    note: "ใช้ถามราคาสินค้าในร้านค้าหรือตลาด"
  },
  {
    id: "w05", category: "medical", tier: "pro",
    th: "ฉันปวดหัวและมีไข้",
    en: "I have a headache and a fever",
    he: "כואב לי הראש ויש לי חום",
    he_read: "โค-เอฟ ลี ฮา-โรช เว-เยช ลี คม",
    note: "ใช้บอกอาการเบื้องต้นที่ร้านขายยาหรือคลินิก"
  },
  {
    id: "w06", category: "money", tier: "pro",
    th: "ฉันต้องการโอนเงินกลับประเทศไทย",
    en: "I want to transfer money to Thailand",
    he: "אני רוצה להעביר כסף לתאילנד",
    he_read: "อา-นี โร-เซ เล-ฮา-เวียร์ เค-เซฟ เล-ไท-ลันด์",
    note: "ใช้ติดต่อเคาน์เตอร์โอนเงินหรือธนาคาร"
  }
];

let currentCategory = "all";
let searchQuery = "";
let isProUser = localStorage.getItem("3lang_pro_active") === "true";
let currentAudio = null;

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
// 2. ระบบสลับแท็บเมนู (คลังศัพท์ / โต้ตอบสด / ฝึกกับ AI)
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

  // ซ่อนช่องค้นหาเมื่ออยู่หน้าโต้ตอบสดหรือ AI
  document.getElementById("vocabHeaderTools").style.display = (tabName === "vocab") ? "block" : "none";
}

// ==========================================
// 3. ระบบเล่นเสียงฮิบรูที่แก้ปัญหาเสียงไม่ออก 100%
// ==========================================
function speakHebrewSafe(text) {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }

  // ใช้ Google Translate TTS ออนไลน์เป็นหลัก เพื่อให้ดังชัดทุกเครื่องแม้ไม่มีแพ็กเกจเสียงฮิบรูในมือถือ
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=iw&q=${encodeURIComponent(text)}`;
  currentAudio = new Audio(url);
  currentAudio.play().catch(() => {
    // หากออฟไลน์ ให้สลับมาใช้เสียงในเครื่องสำรอง
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "he-IL";
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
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
// 4. แสดงผลคลังคำศัพท์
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
// 5. ฟีเจอร์โต้ตอบแบบเรียลไทม์ (Real-Time Translator)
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
    // เรียก API แปลภาษาฟรี (ไทย -> ฮิบรู และ ไทย -> อังกฤษ)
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
      <p class="text-sm font-bold text-blue-900">แปลไทย: "${thMeaning}"</p>
    `;
  };
  recognition.onerror = () => { box.innerHTML = `<p class="text-red-500">ไม่ได้ยินเสียง ลองกดใหม่อีกครั้งครับ</p>`; };
  recognition.start();
}

// ==========================================
// 6. ฟีเจอร์เรียนรู้กับ AI (Interactive Scenarios)
// ==========================================
const AI_SCENARIOS = {
  factory: [
    { speaker: "ai", he: "בוקר טוב! הכל מוכן לעבודה?", read: "โบ-เกอร์ โทฟ! ฮา-โคล มู-คัน เล-อา-โว-ดา?", th: "สวัสดีตอนเช้า! ทุกอย่างพร้อมทำงานหรือยัง?" },
    { speaker: "user_options", options: [
      { he: "כן, אני מוכן", read: "เคน, อา-นี มู-คัน", th: "ครับ ผมพร้อมแล้ว" },
      { he: "רגע, חסר לי כלי עבודה", read: "เร-กา, คา-เซอร์ ลี เคลี อา-โว-ดา", th: "สักครู่ครับ ผมขาดเครื่องมือทำงาน" }
    ]}
  ],
  market: [
    { speaker: "ai", he: "שלום! במה אפשר לעזור?", read: "ชา-โลม! บา-เม เอฟ-ชาร์ เล-อา-ซอร์?", th: "สวัสดี! มีอะไรให้ช่วยไหม?" },
    { speaker: "user_options", options: [
      { he: "כמה עולה קילו עגבניות?", read: "คา-มา โอ-เล คี-โล อัก-วา-นี-โยต?", th: "มะเขือเทศกิโลละเท่าไหร่?" },
      { he: "איפה הקופה בבקשה?", read: "เอ-โฟ ฮา-คู-ปา บา-วา-คา-ชา?", th: "แคชเชียร์จ่ายเงินอยู่ตรงไหนครับ?" }
    ]}
  ],
  doctor: [
    { speaker: "ai", he: "מה הבעיה? איפה כואב לך?", read: "มา ฮา-บา-อา-ยา? เอ-โฟ โค-เอฟ เล-คา?", th: "เป็นอะไรมา? เจ็บตรงไหน?" },
    { speaker: "user_options", options: [
      { he: "כואב לי הגב", read: "โค-เอฟ ลี ฮา-กัฟ", th: "ผมปวดหลังครับ" },
      { he: "יש לי חום וכאב גרון", read: "เยช ลี คม เว-เค-เอฟ กา-โรน", th: "ผมมีไข้และเจ็บคอครับ" }
    ]}
  ],
  salary: [
    { speaker: "ai", he: "כן, מה רצית לשאול?", read: "เคน, มา รา-ซี-ตา ลิช-โอล?", th: "ครับ อยากถามเรื่องอะไร?" },
    { speaker: "user_options", options: [
      { he: "מתי נכנסת המשכורת?", read: "มา-ไท นิค-เน-เซต ฮา-มัส-โค-เรต?", th: "เงินเดือนเข้าวันไหนครับ?" },
      { he: "כמה שעות נוספות עבדתי החודש?", read: "คา-มา ชา-โอต โน-ซา-โฟต อา-วัด-ติ ฮา-โค-เดช?", th: "เดือนนี้ผมทำโอทีไปกี่ชั่วโมงครับ?" }
    ]}
  ]
};

function startAiScenario(type) {
  const chatBox = document.getElementById("aiChatBox");
  const choicesBox = document.getElementById("aiReplyChoices");
  const scenario = AI_SCENARIOS[type];
  const aiLine = scenario[0];
  const userOpts = scenario[1].options;

  chatBox.innerHTML = `
    <div class="bg-blue-100 text-blue-950 p-3 rounded-xl rounded-tl-none space-y-1">
      <div class="flex justify-between items-center">
        <span class="font-bold text-[10px] text-blue-700">คู่สนทนา (AI)</span>
        <button onclick="speakHebrewSafe('${aiLine.he}')" class="bg-blue-600 text-white px-2 py-0.5 rounded-full text-[10px]">🔊 ฟังเสียง</button>
      </div>
      <p class="text-base font-bold text-right" dir="rtl">${aiLine.he}</p>
      <p class="text-amber-800 font-semibold">อ่านว่า: "${aiLine.read}"</p>
      <p class="text-slate-600">แปล: ${aiLine.th}</p>
    </div>
  `;
  speakHebrewSafe(aiLine.he);

  choicesBox.innerHTML = `<p class="text-[11px] font-bold text-slate-600">เลือกคำตอบของคุณ (กดเพื่อฟังและตอบ):</p>` + 
    userOpts.map(opt => `
      <button onclick='replyAiScenario(${JSON.stringify(opt)})' class="w-full text-left bg-white hover:bg-amber-50 border border-slate-300 p-2.5 rounded-xl text-xs space-y-0.5">
        <p class="font-bold text-blue-900">${opt.th}</p>
        <p class="text-amber-700">พูดว่า: "${opt.read}"</p>
      </button>
    `).join("");
}

function replyAiScenario(opt) {
  const chatBox = document.getElementById("aiChatBox");
  chatBox.innerHTML += `
    <div class="bg-emerald-100 text-emerald-950 p-3 rounded-xl rounded-tr-none space-y-1 ml-6">
      <div class="flex justify-between items-center">
        <span class="font-bold text-[10px] text-emerald-700">คุณตอบกลับ</span>
        <button onclick="speakHebrewSafe('${opt.he}')" class="bg-emerald-600 text-white px-2 py-0.5 rounded-full text-[10px]">🔊 ฟังซ้ำ</button>
      </div>
      <p class="text-base font-bold text-right" dir="rtl">${opt.he}</p>
      <p class="text-amber-800 font-semibold">อ่านว่า: "${opt.read}"</p>
      <p class="text-slate-600">แปล: ${opt.th}</p>
    </div>
  `;
  speakHebrewSafe(opt.he);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// ==========================================
// 7. ระบบสิทธิ์ Pro, จอใหญ่ และแนะนำการติดตั้ง
// ==========================================
function updateProUI() {
  const badge = document.getElementById("statusBadge");
  const btn = document.getElementById("proBtn");
  if (isProUser) {
    badge.textContent = "PRO ★";
    badge.className = "text-xs bg-amber-400 text-slate-900 px-2.5 py-1 rounded-full font-bold";
    btn.classList.add("hidden");
  }
}

function openProModal() { document.getElementById("proModal").classList.remove("hidden"); }
function closeProModal() { document.getElementById("proModal").classList.add("hidden"); }

function activateLicense() {
  const key = document.getElementById("licenseInput").value.trim().toUpperCase();
  if (key === "TEST-PRO") {
    localStorage.setItem("3lang_pro_active", "true");
    isProUser = true;
    updateProUI();
    renderVocab();
    closeProModal();
    alert("ปลดล็อกเวอร์ชัน Pro สำเร็จ!");
  } else {
    const msg = document.getElementById("licenseMsg");
    msg.textContent = "❌ รหัสไม่ถูกต้อง (ทดสอบพิมพ์ TEST-PRO)";
    msg.className = "text-xs mt-1 text-center text-red-600";
    msg.classList.remove("hidden");
  }
}

function openBigScreen(item) {
  document.getElementById("bigTh").textContent = item.th;
  document.getElementById("bigHe").textContent = item.he;
  document.getElementById("bigEn").textContent = item.en;
  document.getElementById("bigAudioBtn").onclick = () => speakHebrewSafe(item.he);
  document.getElementById("bigScreenModal").classList.remove("hidden");
}
function closeBigScreen() { document.getElementById("bigScreenModal").classList.add("hidden"); }

function handleInstallClick() {
  document.getElementById("installGuideModal").classList.remove("hidden");
}
