const API_URL = "https://script.google.com/macros/s/AKfycbyeda1O1hCLvK_DFquHPeHlNN5AtlySaam-28w4bpzEtuQZ_GuzpZe6ZH7T4BL3pu4M/exec";
const CATEGORIES = [
  { id: "all", name: "ทั้งหมด" },
  { id: "workshop", name: "งานช่าง/โรงงาน" },
  { id: "daily", name: "ชีวิตประจำวัน" },
  { id: "medical", name: "โรงพยาบาล/ฉุกเฉิน" },
  { id: "money", name: "การเงิน/เอกสาร" }
];

let VOCAB_DATA = JSON.parse(localStorage.getItem("hebrew_vocab_cache") || "[]");
let currentCategory = "all", searchQuery = "", isProUser = localStorage.getItem("3lang_pro_active") === "true", currentAudio = null, currentAiOptions = [];

function getDeviceId() {
  let devId = localStorage.getItem("hebrew_app_device_id");
  if (!devId) { devId = "DEV-" + Math.random().toString(36).substring(2, 10).toUpperCase(); localStorage.setItem("hebrew_app_device_id", devId); }
  return devId;
}

document.addEventListener("DOMContentLoaded", () => {
  updateProUI(); renderCategories();
  if (VOCAB_DATA.length > 0) renderVocab();
  loadVocabFromSheet();
  const s = document.getElementById("searchInput");
  if (s) s.addEventListener("input", (e) => { searchQuery = e.target.value.toLowerCase().trim(); renderVocab(); });
});

async function loadVocabFromSheet() {
  const container = document.getElementById("tab-vocab");
  if (VOCAB_DATA.length === 0) container.innerHTML = `<div class="text-center py-10 text-blue-700 text-sm font-medium">⏳ กำลังโหลดคลังคำศัพท์ล่าสุด...</div>`;
  try {
    const res = await fetch(`${API_URL}?action=getVocab`);
    const data = await res.json();
    if (Array.isArray(data) && data.length > 0) {
      VOCAB_DATA = data;
      localStorage.setItem("hebrew_vocab_cache", JSON.stringify(data));
      renderVocab();
    }
  } catch (e) {
    if (VOCAB_DATA.length === 0) container.innerHTML = `<div class="text-center py-10 text-red-500 text-sm">ไม่สามารถโหลดคำศัพท์ได้ กรุณาเช็กอินเทอร์เน็ต</div>`;
  }
}

function switchTab(tabName) {
  ["vocab", "realtime", "ai"].forEach(t => {
    document.getElementById(`tab-${t}`).classList.add("hidden");
    document.getElementById(`nav-${t}`).className = "py-2.5 flex flex-col items-center justify-center text-slate-500";
  });
  document.getElementById(`tab-${tabName}`).classList.remove("hidden");
  document.getElementById(`nav-${tabName}`).className = "py-2.5 flex flex-col items-center justify-center text-blue-700 font-bold border-t-2 border-blue-700";
  document.getElementById("vocabHeaderTools").style.display = (tabName === "vocab") ? "block" : "none";
}

function speakHebrewSafe(text) {
  if (currentAudio) { currentAudio.pause(); currentAudio = null; }
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  const voices = window.speechSynthesis ? window.speechSynthesis.getVoices() : [];
  const hebrewVoice = voices.find(v => v.lang.includes('he') || v.lang.includes('iw'));
  if (hebrewVoice) {
    const u = new SpeechSynthesisUtterance(text); u.voice = hebrewVoice; u.lang = hebrewVoice.lang; u.rate = 0.85;
    window.speechSynthesis.speak(u); return;
  }
  currentAudio = new Audio(`https://api.streamelements.com/kappa/v2/speech?voice=Carmit&text=${encodeURIComponent(text)}`);
  currentAudio.play().catch(() => {
    currentAudio = new Audio(`https://translate.google.com/translate_tts?ie=UTF-8&client=dict-chrome-ex&tl=he&q=${encodeURIComponent(text)}`);
    currentAudio.play().catch(() => alert("อุปกรณ์นี้ไม่รองรับเสียงฮิบรูอัตโนมัติ"));
  });
}

function speakEnglish(text) {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = "en-US"; u.rate = 0.9; window.speechSynthesis.speak(u);
  }
}

function renderCategories() {
  document.getElementById("categoryTabs").innerHTML = CATEGORIES.map(cat => `
    <button onclick="selectCategory('${cat.id}')" class="px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${currentCategory === cat.id ? "bg-amber-400 text-slate-900 font-bold shadow" : "bg-blue-900/80 text-blue-100"}">${cat.name}</button>
  `).join("");
}

function selectCategory(catId) { currentCategory = catId; renderCategories(); renderVocab(); }

function renderVocab() {
  const container = document.getElementById("tab-vocab");
  const filtered = VOCAB_DATA.filter(item => (currentCategory === "all" || item.category === currentCategory) && (item.th.toLowerCase().includes(searchQuery) || item.en.toLowerCase().includes(searchQuery) || item.he_read.toLowerCase().includes(searchQuery)));
  if (filtered.length === 0) { container.innerHTML = `<div class="text-center py-10 text-slate-400 text-sm">ไม่พบคำศัพท์ที่ค้นหา</div>`; return; }
  container.innerHTML = filtered.map(item => {
    if (item.tier === "pro" && !isProUser) {
      return `<div onclick="openProModal()" class="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 cursor-pointer"><div class="flex justify-between items-center mb-2"><span class="text-base font-bold text-slate-800">${item.th}</span><span class="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-md">🔒 เฉพาะ Pro</span></div><div class="blur-[4px] select-none opacity-60"><p class="text-lg font-bold text-blue-900">משפט לדוגמה נעול</p><p class="text-xs text-slate-600">คำอ่านภาษาไทยสำหรับสมาชิก Pro</p></div><p class="text-xs text-blue-600 font-semibold text-center mt-2">แตะเพื่อปลดล็อก →</p></div>`;
    }
    return `<div class="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 space-y-2.5"><div class="flex justify-between items-start gap-2"><h3 class="text-base font-bold text-slate-800">${item.th}</h3><button onclick="openBigScreenById('${item.id}')" class="text-slate-500 bg-slate-100 px-2 py-1 rounded-lg text-xs">⛶ จอใหญ่</button></div><div class="bg-blue-50/70 rounded-xl p-3 border border-blue-100 flex justify-between items-center"><div><p class="text-xl font-bold text-blue-950" dir="rtl">${item.he}</p><p class="text-sm font-semibold text-amber-700 mt-0.5">อ่านว่า: "${item.he_read}"</p></div><button onclick="speakHebrewSafe('${item.he}')" class="bg-blue-600 active:scale-95 text-white w-11 h-11 rounded-full flex items-center justify-center shadow-md shrink-0">🔊</button></div><div class="flex justify-between items-center px-1"><p class="text-sm font-medium text-slate-600">🇬🇧 ${item.en}</p><button onclick="speakEnglish('${item.en.replace(/'/g, "\\'")}')" class="text-xs text-blue-600 font-semibold">ฟังอังกฤษ</button></div><p class="text-[11px] text-slate-500 bg-slate-50 px-2.5 py-1.5 rounded-lg">💡 ${item.note}</p></div>`;
  }).join("");
}

async function translateRealtime() {
  const thText = document.getElementById("rtInput").value.trim();
  if (!thText) return alert("กรุณาพิมพ์หรือพูดข้อความภาษาไทยก่อนครับ");
  const resBox = document.getElementById("rtResultBox"), heEl = document.getElementById("rtHeText"), enEl = document.getElementById("rtEnText");
  resBox.classList.remove("hidden"); heEl.textContent = "กำลังแปลภาษา..."; enEl.textContent = "";
  try {
    const [resHe, resEn] = await Promise.all([
      fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=th&tl=iw&dt=t&q=${encodeURIComponent(thText)}`).then(r => r.json()),
      fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=th&tl=en&dt=t&q=${encodeURIComponent(thText)}`).then(r => r.json())
    ]);
    const heT = resHe[0].map(x => x[0]).join(""), enT = resEn[0].map(x => x[0]).join("");
    heEl.textContent = heT; enEl.textContent = `🇬🇧 อังกฤษ: ${enT}`; speakHebrewSafe(heT);
  } catch (e) { heEl.textContent = "ไม่สามารถเชื่อมต่อระบบแปลภาษาได้"; }
}

function startVoiceInput(lang) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return alert("เบราว์เซอร์นี้ไม่รองรับการพิมพ์ด้วยเสียง");
  const r = new SR(); r.lang = lang; const btn = document.getElementById("micBtn"); btn.textContent = "🔴 กำลังฟัง... พูดได้เลย";
  r.onresult = (e) => { document.getElementById("rtInput").value = e.results[0][0].transcript; btn.textContent = "🎤 กดพูดภาษาไทย"; translateRealtime(); };
  r.onerror = () => { btn.textContent = "🎤 กดพูดภาษาไทย"; }; r.start();
}

function startHebrewToThai() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return alert("เบราว์เซอร์นี้ไม่รองรับการรับเสียง");
  const r = new SR(); r.lang = "he-IL"; const box = document.getElementById("heToThResult");
  box.classList.remove("hidden"); box.innerHTML = `<p class="text-amber-700 font-bold">🔴 กำลังฟังเสียงภาษาฮิบรู...</p>`;
  r.onresult = async (e) => {
    const heS = e.results[0][0].transcript;
    const resTh = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=iw&tl=th&dt=t&q=${encodeURIComponent(heS)}`).then(r => r.json());
    box.innerHTML = `<p class="text-slate-500 text-right" dir="rtl">${heS}</p><p class="text-sm font-bold text-blue-900">แปลไทย: "${resTh[0].map(x => x[0]).join("")}"</p>`;
  };
  r.onerror = () => { box.innerHTML = `<p class="text-red-500">ไม่ได้ยินเสียง ลองกดใหม่อีกครั้งครับ</p>`; }; r.start();
}

const AI_SCENARIOS = {
  factory: [{ he: "בוקר טוב! הכל מוכן לעבודה?", read: "โบ-เกอร์ โทฟ! ฮา-โคล มู-คัน เล-อา-โว-ดา?", th: "สวัสดีตอนเช้า! ทุกอย่างพร้อมทำงานหรือยัง?" }, [{ he: "כן, אני מוכן", read: "เคน, อา-นี มู-คัน", th: "ครับ ผมพร้อมแล้ว" }, { he: "רגע, חסר לי כלי עבודה", read: "เร-กา, คา-เซอร์ ลี เคลี อา-โว-ดา", th: "สักครู่ครับ ผมขาดเครื่องมือทำงาน" }]],
  market: [{ he: "שלום! במה אפשר לעזור?", read: "ชา-โลม! บา-เม เอฟ-ชาร์ เล-อา-ซอร์?", th: "สวัสดี! มีอะไรให้ช่วยไหม?" }, [{ he: "כמה עולה קילו עגבניות?", read: "คา-มา โอ-เล คี-โล อัก-วา-นี-โยต?", th: "มะเขือเทศกิโลละเท่าไหร่?" }, { he: "איפה הקופה בבקשה?", read: "เอ-โฟ ฮา-คู-ปา บา-วา-คา-ชา?", th: "แคชเชียร์จ่ายเงินอยู่ตรงไหนครับ?" }]],
  doctor: [{ he: "מה הבעיה? איפה כואב לך?", read: "มา ฮา-บา-อา-ยา? เอ-โฟ โค-เอฟ เล-คา?", th: "เป็นอะไรมา? เจ็บตรงไหน?" }, [{ he: "כואב לי הגב", read: "โค-เอฟ ลี ฮา-กัฟ", th: "ผมปวดหลังครับ" }, { he: "יש לי חום וכאב גרון", read: "เยช ลี คม เว-เค-เอฟ กา-โรน", th: "ผมมีไข้และเจ็บคอครับ" }]],
  salary: [{ he: "כן, מה רצית לשאול?", read: "เคน, มา รา-ซี-ตา ลิช-โอล?", th: "ครับ อยากถามเรื่องอะไร?" }, [{ he: "מתי נכנסת המשכורת?", read: "มา-ไท นิค-เน-เซต ฮา-มัส-โค-เรต?", th: "เงินเดือนเข้าวันไหนครับ?" }, { he: "כמה שעות נוספות עבדתי החודש?", read: "คา-มา ชา-โอต โน-ซา-โฟต อา-วัด-ติ ฮา-โค-เดช?", th: "เดือนนี้ผมทำโอทีไปกี่ชั่วโมงครับ?" }]]
};

function startAiScenario(type) {
  const chatBox = document.getElementById("aiChatBox"), choicesBox = document.getElementById("aiReplyChoices");
  const aiLine = AI_SCENARIOS[type][0]; currentAiOptions = AI_SCENARIOS[type][1];
  chatBox.innerHTML = `<div class="bg-blue-100 text-blue-950 p-3 rounded-xl rounded-tl-none space-y-1"><div class="flex justify-between items-center"><span class="font-bold text-[10px] text-blue-700">คู่สนทนา (AI)</span><button onclick="speakHebrewSafe('${aiLine.he}')" class="bg-blue-600 text-white px-2 py-0.5 rounded-full text-[10px]">🔊 ฟังเสียง</button></div><p class="text-base font-bold text-right" dir="rtl">${aiLine.he}</p><p class="text-amber-800 font-semibold">อ่านว่า: "${aiLine.read}"</p><p class="text-slate-600">แปล: ${aiLine.th}</p></div>`;
  speakHebrewSafe(aiLine.he);
  choicesBox.innerHTML = `<p class="text-[11px] font-bold text-slate-600">เลือกคำตอบของคุณ:</p>` + currentAiOptions.map((opt, idx) => `<button onclick="replyAiScenarioByIndex(${idx})" class="w-full text-left bg-white hover:bg-amber-50 border border-slate-300 p-2.5 rounded-xl text-xs space-y-0.5"><p class="font-bold text-blue-900">${opt.th}</p><p class="text-amber-700">พูดว่า: "${opt.read}"</p></button>`).join("");
}

function replyAiScenarioByIndex(idx) {
  const opt = currentAiOptions[idx]; if (!opt) return;
  const chatBox = document.getElementById("aiChatBox");
  chatBox.innerHTML += `<div class="bg-emerald-100 text-emerald-950 p-3 rounded-xl rounded-tr-none space-y-1 ml-6"><div class="flex justify-between items-center"><span class="font-bold text-[10px] text-emerald-700">คุณตอบกลับ</span><button onclick="speakHebrewSafe('${opt.he}')" class="bg-emerald-600 text-white px-2 py-0.5 rounded-full text-[10px]">🔊 ฟังซ้ำ</button></div><p class="text-base font-bold text-right" dir="rtl">${opt.he}</p><p class="text-amber-800 font-semibold">อ่านว่า: "${opt.read}"</p><p class="text-slate-600">แปล: ${opt.th}</p></div>`;
  speakHebrewSafe(opt.he); chatBox.scrollTop = chatBox.scrollHeight;
}

function updateProUI() {
  const badge = document.getElementById("statusBadge"), btn = document.getElementById("proBtn");
  const savedKey = localStorage.getItem("3lang_pro_key") || "TEST-PRO";
  if (isProUser && badge && btn) {
    badge.textContent = `PRO ★ ${savedKey}`;
    badge.className = "text-xs bg-amber-400 text-blue-950 px-2 py-0.5 rounded font-bold";
  } else if (badge) {
    badge.textContent = "เวอร์ชันทดลองใช้ฟรี";
    badge.className = "text-xs bg-blue-800 px-2 py-0.5 rounded text-blue-200";
  }
}

function openProModal() { document.getElementById("proModal").classList.remove("hidden"); }
function closeProModal() { document.getElementById("proModal").classList.add("hidden"); }

async function activateLicense() {
  const key = document.getElementById("licenseInput").value.trim().toUpperCase(), msg = document.getElementById("licenseMsg"), btn = document.getElementById("activateBtn");
  if (!key) return;
  btn.disabled = true; btn.textContent = "กำลังตรวจสอบรหัส..."; msg.classList.add("hidden");
  if (key === "TEST-PRO") {
    localStorage.setItem("3lang_pro_active", "true");
    localStorage.setItem("3lang_pro_key", "TEST-PRO");
    isProUser = true; updateProUI(); renderVocab();
    alert("ปลดล็อกเวอร์ชัน Pro สำเร็จ! (โหมดทดสอบ)"); btn.disabled = false; btn.textContent = "ยืนยันรหัสปลดล็อก"; closeProModal(); return;
  }
  try {
    const res = await fetch(`${API_URL}?action=verify&key=${encodeURIComponent(key)}&device=${encodeURIComponent(getDeviceId())}`);
    const data = await res.json();
    if (data.valid) {
      localStorage.setItem("3lang_pro_active", "true");
      localStorage.setItem("3lang_pro_key", key);
      isProUser = true; updateProUI(); renderVocab();
      alert("🎉 " + (data.message || "ปลดล็อกเวอร์ชัน Pro เรียบร้อยแล้ว!")); closeProModal();
    } else {
      msg.textContent = "❌ " + (data.message || "รหัสไม่ถูกต้องหรือถูกใช้งานครบจำนวนเครื่องแล้ว");
      msg.className = "text-xs mt-1 text-center text-red-600 font-medium"; msg.classList.remove("hidden");
    }
  } catch (err) {
    msg.textContent = "⚠️ ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาเช็กอินเทอร์เน็ต";
    msg.className = "text-xs mt-1 text-center text-amber-600"; msg.classList.remove("hidden");
  } finally { btn.disabled = false; btn.textContent = "ยืนยันรหัสปลดล็อก"; }
}

      alert("🎉 " + (data.message || "ปลดล็อกเวอร์ชัน Pro เรียบร้อยแล้ว!"));
    } else {
      msg.textContent = "❌ " + (data.message || "รหัสไม่ถูกต้องหรือถูกใช้งานครบจำนวนเครื่องแล้ว");
      msg.className = "text-xs mt-1 text-center text-red-600 font-medium"; msg.classList.remove("hidden");
    }
  } catch (err) {
    msg.textContent = "⚠️ ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาเช็กอินเทอร์เน็ต";
    msg.className = "text-xs mt-1 text-center text-amber-600"; msg.classList.remove("hidden");
  } finally { btn.disabled = false; btn.textContent = "ยืนยันรหัสปลดล็อก"; }
}

function openBigScreenById(id) {
  const item = VOCAB_DATA.find(x => x.id === id); if (!item) return;
  document.getElementById("bigTh").textContent = item.th; document.getElementById("bigHe").textContent = item.he; document.getElementById("bigEn").textContent = item.en;
  document.getElementById("bigAudioBtn").onclick = () => speakHebrewSafe(item.he);
  document.getElementById("bigScreenModal").classList.remove("hidden");
}

function closeBigScreen() { document.getElementById("bigScreenModal").classList.add("hidden"); }
function handleInstallClick() { document.getElementById("installGuideModal").classList.remove("hidden"); }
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

  // กรณีเครื่องเก่าที่ปลดล็อกก่อนอัปเดตโค้ด (ยังไม่มีการเก็บรหัสลงเครื่อง) -> ล็อกเพื่อให้ยืนยันรหัสใหม่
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

verifyProStatusInBackground();
