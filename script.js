/* =====================================
   عَون | A'WN
   JavaScript - Main Application
===================================== */

const CONFIG = {
  supabaseUrl: "https://rgawrmcnlxzbomjfhkgo.supabase.co",
  supabaseKey: "sb_publishable_Kz8sRmQ7znI4td08eKj1rQ_oSffF_sZ"
};

const STORAGE_KEY = "awn_school_data";
const THEME_KEY = "awn_theme";
const SOUND_KEY = "awn_sound";

let supabaseClient = null;
let soundEnabled = localStorage.getItem(SOUND_KEY) === "true";

let schoolData = JSON.parse(
  localStorage.getItem(STORAGE_KEY) || JSON.stringify({
    students: [],
    classes: [],
    certificates: [],
    attendance: [],
    announcements: [],
    points: [],
    ideas: []
  })
);

/* تحميل Supabase */

function loadSupabase() {
  if (window.supabase) {
    initializeSupabase();
    return;
  }

  const script = document.createElement("script");
  script.src =
    "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";

  script.onload = initializeSupabase;
  script.onerror = () => {
    showToast("تعذر تحميل الاتصال بقاعدة البيانات");
  };

  document.head.appendChild(script);
}

function initializeSupabase() {
  if (!window.supabase) return;

  supabaseClient = window.supabase.createClient(
    CONFIG.supabaseUrl,
    CONFIG.supabaseKey
  );

  console.log("A'WN: Supabase initialized");
}

/* حفظ البيانات */

function saveData() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(schoolData)
  );

  const saved = document.getElementById("lastSaved");

  if (saved) {
    saved.textContent = new Date().toLocaleTimeString("ar-SA");
  }

  updateCounters();
}

function updateCounters() {
  const savedCount = document.getElementById("savedCount");
  const ideaCount = document.getElementById("ideaCount");

  if (savedCount) {
    savedCount.textContent =
      schoolData.certificates.length;
  }

  if (ideaCount) {
    ideaCount.textContent =
      schoolData.ideas.length;
  }
}

/* الإشعارات */

function showToast(message) {
  let toast = document.getElementById("toast");

  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    document.body.appendChild(toast);
  }

  toast.textContent = message;

  Object.assign(toast.style, {
    position: "fixed",
    bottom: "25px",
    left: "50%",
    transform: "translateX(-50%)",
    background: "#173B45",
    color: "#fff",
    padding: "12px 22px",
    borderRadius: "14px",
    zIndex: "99999",
    boxShadow: "0 5px 20px #0002",
    textAlign: "center"
  });

  toast.style.display = "block";

  clearTimeout(window.toastTimer);

  window.toastTimer = setTimeout(() => {
    toast.style.display = "none";
  }, 2800);
}

/* الوضع الليلي */

function applyTheme() {
  const theme = localStorage.getItem(THEME_KEY) || "light";

  document.body.classList.toggle(
    "dark-mode",
    theme === "dark"
  );
}

function toggleTheme() {
  const dark = document.body.classList.toggle("dark-mode");

  localStorage.setItem(
    THEME_KEY,
    dark ? "dark" : "light"
  );

  showToast(dark ? "تم تفعيل الوضع الليلي" : "تم تفعيل الوضع النهاري");
}

/* الصوت */

function toggleSound() {
  soundEnabled = !soundEnabled;

  localStorage.setItem(
    SOUND_KEY,
    String(soundEnabled)
  );

  showToast(
    soundEnabled ? "تم تفعيل الصوت" : "تم إيقاف الصوت"
  );
}

function playClickSound() {
  if (!soundEnabled) return;

  try {
    const audioContext = new (
      window.AudioContext || window.webkitAudioContext
    )();

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.frequency.value = 650;
    gain.gain.value = 0.035;

    oscillator.start();

    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audioContext.currentTime + 0.09
    );

    oscillator.stop(audioContext.currentTime + 0.09);
  } catch (error) {
    console.log("Audio unavailable");
  }
}

/* القائمة الجانبية */

function toggleSidebar() {
  const sidebar = document.getElementById("sidebar");

  if (sidebar) {
    sidebar.classList.toggle("open");
  }
}

/* البحث */

function setupSearch() {
  const search = document.getElementById("globalSearch");

  if (!search) return;

  search.addEventListener("input", event => {
    const value = event.target.value
      .trim()
      .toLowerCase();

    document.querySelectorAll(
      "[data-search], .tool-card, .card"
    ).forEach(item => {
      const content = (
        item.dataset.search || item.textContent
      ).toLowerCase();

      item.style.display =
        content.includes(value) ? "" : "none";
    });
  });
}

/* نافذة الأدوات */

function openModal(title, content = "") {
  const modal = document.getElementById("modalBackdrop");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");

  if (modalTitle) modalTitle.textContent = title;
  if (modalBody) modalBody.innerHTML = content;

  if (modal) modal.style.display = "flex";
}

function closeModal() {
  const modal = document.getElementById("modalBackdrop");

  if (modal) modal.style.display = "none";
}

/* روابط التنقل */

function setupNavigation() {
  document.querySelectorAll("[data-page]").forEach(button => {
    button.addEventListener("click", () => {
      const page = button.dataset.page;

      document.querySelectorAll("[data-page]").forEach(item => {
        item.classList.remove("active");
      });

      button.classList.add("active");

      document.querySelectorAll(".page").forEach(section => {
        section.style.display = "none";
      });

      const target = document.getElementById(page);

      if (target) {
        target.style.display = "block";
      }

      const crumb = document.getElementById("pageCrumb");

      if (crumb) {
        crumb.textContent = button.textContent.trim();
      }

      const sidebar = document.getElementById("sidebar");

      if (sidebar) sidebar.classList.remove("open");
    });
  });
}

/* التاريخ */

function updateDate() {
  const today = new Date();

  const year = document.getElementById("year");
  const todayLabel = document.getElementById("todayLabel");

  if (year) {
    year.textContent = today.getFullYear();
  }

  if (todayLabel) {
    todayLabel.textContent = today.toLocaleDateString("ar-SA", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  }
}

/* الطباعة */

function printPage() {
  window.print();
}

/* النسخ الاحتياطي */

function exportBackup() {
  const file = new Blob(
    [JSON.stringify(schoolData, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(file);
  const link = document.createElement("a");

  link.href = url;
  link.download = "awn-backup.json";
  link.click();

  URL.revokeObjectURL(url);

  showToast("تم تجهيز النسخة الاحتياطية");
}

function importBackup(file) {
  if (!file) return;

  const reader = new FileReader();

  reader.onload = event => {
    try {
      const imported = JSON.parse(event.target.result);

      if (!imported || typeof imported !== "object") {
        throw new Error("Invalid backup");
      }

      schoolData = {
        ...schoolData,
        ...imported
      };

      saveData();
      showToast("تم استرجاع البيانات بنجاح");
    } catch {
      showToast("ملف النسخة الاحتياطية غير صالح");
    }
  };

  reader.readAsText(file);
}

/* تشغيل المنصة */

document.addEventListener("DOMContentLoaded", () => {
  applyTheme();
  updateDate();
  updateCounters();
  setupSearch();
  setupNavigation();
  loadSupabase();

  const themeBtn = document.getElementById("themeBtn");
  const soundBtn = document.getElementById("soundBtn");
  const menuBtn = document.getElementById("menuBtn");
  const closeBtn = document.getElementById("closeModal");
  const printBtn = document.getElementById("printBtn");

  if (themeBtn) {
    themeBtn.addEventListener("click", toggleTheme);
  }

  if (soundBtn) {
    soundBtn.addEventListener("click", toggleSound);
  }

  if (menuBtn) {
    menuBtn.addEventListener("click", toggleSidebar);
  }

  if (closeBtn) {
    closeBtn.addEventListener("click", closeModal);
  }

  if (printBtn) {
    printBtn.addEventListener("click", printPage);
  }

  document.querySelectorAll("button").forEach(button => {
    button.addEventListener("click", playClickSound);
  });

  console.log("عَون جاهزة للعمل 🌿");
});
