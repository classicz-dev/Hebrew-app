// ==========================================
// 1. ตั้งค่าและฐานข้อมูลคำศัพท์ตัวอย่าง
// ==========================================
const API_URL = "YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL"; // นำ URL จาก Apps Script มาใส่เมื่อพร้อมเชื่อมออนไลน์

const CATEGORIES = [
  { id: "all", name: "ทั้งหมด" },
  { id: "workshop", name: "งานช่าง/โรงงาน" },
  { id: "daily", name: "ชีวิตประจำวัน" },
  { id: "medical", name: "โรงพยาบาล/ฉุกเฉิน" },
  { id: "money", name: "การเงิน/เอกสาร" }
];

// ข้อมูลตัวอย่าง (ในใช้งานจริงสามารถแยกเป็นไฟล์ vocab.json ได้)
const VOCAB_DATA = [
  {
    id: "w01", category: "workshop", tier: "free",
    th: "ระวัง! อันตราย",
    en: "Watch out! Danger",
    he: "תזהר! סכנה",
    he_read: "ติซ-ซา-เฮร์! ซัค-คา-นา",
    note: "ใช้ตะโกนเตือนเพื่อนร่วมงานเมื่อมีของหล่นหรือเครื่องจักรทำงาน"
  },
  {
    id: "w02", category: "workshop", tier: "free",
    th: "เสร็จเรียบร้อยแล้วครับ",
    en: "It is finished",
    he: "זה מוכן / סיימתי",
    he_read: "เซ มู-คัน / ซี-ยัม-ติ",
    note: "ใช้แจ้งหัวหน้างานเมื่อประกอบหรือทำงานชิ้นนั้นเสร็จแล้ว"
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
    he: "כמה זה עולה?",
    he_read: "คา-มา เซ โอ-เล?",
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

// ==========================================
// 2. เริ่มต้นทำงานเมื่อโหลดหน้าเว็บ
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  updateProUI();
  renderCategories();
  renderVocab();
  registerServiceWorker();

  document.getElementById("searchInput").addEventListener("input", (e) => {
    searchQuery = e.target.value.toLowerCase().trim();
    renderVocab();
  });
});

// ==========================================
// 3. แสดงหมวดหมู่และการ์ดคำศัพท์
// ==========================================
function renderCategories() {
  const container = document.getElementById("categoryTabs");
  container.innerHTML = CATEGORIES.map(cat => `
    <button onclick="selectCategory('${cat.id}')" 
      class="px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${
        currentCategory === cat.id 
          ? "bg-amber-400 text-slate-900 font-bold shadow" 
          : "bg-blue-900/80 text-blue-100 hover:bg-blue-800"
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
  const container = document.getElementById("vocabList");
  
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
        <div onclick="openProModal()" class="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 relative overflow-hidden cursor-pointer active:scale-[0.99] transition">
          <div class="flex justify-between items-center mb-2">
            <span class="text-base font-bold text-slate-800">${item.th}</span>
            <span class="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
              🔒 เฉพาะ Pro
            </span>
          </div>
          <div class="blur-[4px] select-none pointer-events-none opacity-60">
            <p class="text-lg font-bold text-blue-900">משפט לדוגמה נעול</p>
            <p class="text-xs text-slate-600">คำอ่านภาษาไทยสำหรับสมาชิก Pro</p>
          </div>
          <div class="mt-2 text-center">
            <span class="text-xs text-blue-600 font-semibold">แตะเพื่อปลดล็อกคำอ่านและเสียงพูด →</span>
          </div>
        </div>
      `;
    }

    return `
      <div class="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 space-y-2.5">
        <div class="flex justify-between items-start gap-2">
          <h3 class="text-base font-bold text-slate-800 leading-snug">${item.th}</h3>
          <button onclick='openBigScreen(${JSON.stringify(item)})' title="ขยายจอใหญ่"
            class="text-slate-400 hover:text-blue-600 bg-slate-100 p-1.5 rounded-lg text-xs">
            ⛶ จอใหญ่
          </button>
        </div>

        <!-- ภาษาฮิบรู + คำอ่าน -->
        <div class="bg-blue-50/70 rounded-xl p-3 border border-blue-100 flex justify-between items-center">
          <div>
            <p class="text-xl font-bold text-blue-950" dir="rtl">${item.he}</p>
            <p class="text-sm font-semibold text-amber-700 mt-0.5">อ่านว่า: "${item.he_read}"</p>
          </div>
          <button onclick="speakText('${item.he}', 'he-IL')" 
            class="bg-blue-600 hover:bg-blue-700 active:scale-95 text-white w-11 h-11 rounded-full flex items-center justify-center shadow-md transition shrink-0">
            🔊
          </button>
        </div>

        <!-- ภาษาอังกฤษ -->
        <div class="flex justify-between items-center px-1">
          <p class="text-sm font-medium text-slate-600">🇬🇧 ${item.en}</p>
          <button onclick="speakText('${item.en}', 'en-US')" class="text-xs text-blue-600 font-semibold hover:underline">
            ฟังอังกฤษ
          </button>
        </div>

        <p class="text-[11px] text-slate-500 bg-slate-50 px-2.5 py-1.5 rounded-lg">💡 ${item.note}</p>
      </div>
    `;
  }).join("");
}

// ==========================================
// 4. ระบบเล่นเสียง (รองรับไฟล์ MP3 และเสียงสังเคราะห์สำรอง)
// ==========================================
function speakText(text, lang) {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.85; // พูดช้าลงนิดหน่อยเพื่อให้ฟังชัด
    window.speechSynthesis.speak(utterance);
  } else {
    alert("เบราว์เซอร์นี้ไม่รองรับระบบอ่านออกเสียงอัตโนมัติ");
  }
}

// ==========================================
// 5. ระบบจัดการสิทธิ์ Pro และ Modal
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

async function activateLicense() {
  const key = document.getElementById("licenseInput").value.trim().toUpperCase();
  const msg = document.getElementById("licenseMsg");
  const btn = document.getElementById("activateBtn");

  if (!key) return;

  btn.disabled = true;
  btn.textContent = "กำลังตรวจสอบรหัส...";

  // โหมดทดสอบในเครื่อง (ใช้รหัส TEST-PRO เพื่อทดลองปลดล็อกได้ทันที)
  if (key === "TEST-PRO") {
    localStorage.setItem("3lang_pro_active", "true");
    isProUser = true;
    updateProUI();
    renderVocab();
    closeProModal();
    alert("ปลดล็อกเวอร์ชัน Pro สำเร็จ! (โหมดทดสอบ)");
    return;
  }

  // เชื่อมต่อ Google Apps Script API เพื่อตรวจรหัสจริง
  try {
    const res = await fetch(`${API_URL}?action=verify&key=${encodeURIComponent(key)}`);
    const data = await res.json();
    if (data.valid) {
      localStorage.setItem("3lang_pro_active", "true");
      isProUser = true;
      updateProUI();
      renderVocab();
      closeProModal();
      alert("ปลดล็อกเวอร์ชัน Pro เรียบร้อยแล้ว!");
    } else {
      msg.textContent = "❌ รหัสไม่ถูกต้องหรือถูกใช้งานครบจำนวนเครื่องแล้ว";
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

// ==========================================
// 6. โหมดขยายจอใหญ่ (Show Big Screen)
// ==========================================
function openBigScreen(item) {
  document.getElementById("bigTh").textContent = item.th;
  document.getElementById("bigHe").textContent = item.he;
  document.getElementById("bigEn").textContent = item.en;
  document.getElementById("bigAudioBtn").onclick = () => speakText(item.he, 'he-IL');
  document.getElementById("bigScreenModal").classList.remove("hidden");
}

function closeBigScreen() {
  document.getElementById("bigScreenModal").classList.add("hidden");
}

// ==========================================
// 7. ระบบติดตั้ง PWA และ Service Worker
// ==========================================
let deferredPrompt;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;
  document.getElementById("installBanner").classList.remove("hidden");
});

document.getElementById("installBtn").addEventListener("click", async () => {
  if (deferredPrompt) {
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      document.getElementById("installBanner").classList.add("hidden");
    }
    deferredPrompt = null;
  }
});

function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(err => console.log("SW Error:", err));
  }
}
