/* ==========================================================================
   להבין לקויות למידה — אינטראקטיביות ונגישות קריאה
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initMobileNav();
  initAccessibilityToolbar();
  initTabGroups();
  initAgeSigns();
  initMythCards();
  initScrollSpy();
  initComments();
});

/* 1. Mobile Navigation */
function initMobileNav() {
  const menuBtn = document.getElementById("menu-toggle");
  const nav = document.querySelector(".main-nav");
  if (!menuBtn || !nav) return;

  menuBtn.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    });
  });
}

/* 2. Reading Comfort & Accessibility Toolbar */
function initAccessibilityToolbar() {
  const toggleBtn = document.getElementById("a11y-toggle");
  const bar = document.getElementById("a11y-bar");
  const decBtn = document.getElementById("font-decrease");
  const incBtn = document.getElementById("font-increase");
  const sizeLabel = document.getElementById("font-size-label");
  const spacingBtn = document.getElementById("toggle-spacing");
  const rulerBtn = document.getElementById("toggle-ruler");
  const themeBtn = document.getElementById("toggle-theme");
  const resetBtn = document.getElementById("a11y-reset");
  const ruler = document.getElementById("reading-ruler");

  const STORAGE_KEY = "ld_guide_a11y_v1";
  const themes = ["default", "cream", "contrast"];
  const themeLabels = {
    default: "רקע רגיל",
    cream: "רקע קרם רך",
    contrast: "ניגודיות גבוהה"
  };

  let state = {
    fontScale: 1,
    wideSpacing: false,
    ruler: false,
    theme: "default"
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && typeof saved === "object") {
      state = { ...state, ...saved };
    }
  } catch {
    // Ignore storage access issues in restricted contexts
  }

  function applyState() {
    document.documentElement.style.setProperty("--font-scale", String(state.fontScale));
    sizeLabel.textContent = `${Math.round(state.fontScale * 100)}%`;

    document.body.classList.toggle("spacing-wide", state.wideSpacing);
    spacingBtn.setAttribute("aria-pressed", String(state.wideSpacing));

    document.body.classList.toggle("ruler-active", state.ruler);
    rulerBtn.setAttribute("aria-pressed", String(state.ruler));

    document.body.classList.remove("theme-cream", "theme-contrast");
    if (state.theme === "cream") document.body.classList.add("theme-cream");
    if (state.theme === "contrast") document.body.classList.add("theme-contrast");

    themeBtn.textContent = state.theme === "default" ? "רקע רך / ניגודיות" : themeLabels[state.theme];
    themeBtn.setAttribute("aria-pressed", String(state.theme !== "default"));

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore
    }
  }

  toggleBtn.addEventListener("click", () => {
    const isHidden = bar.hasAttribute("hidden");
    if (isHidden) {
      bar.removeAttribute("hidden");
      toggleBtn.setAttribute("aria-expanded", "true");
    } else {
      bar.setAttribute("hidden", "");
      toggleBtn.setAttribute("aria-expanded", "false");
    }
  });

  decBtn.addEventListener("click", () => {
    state.fontScale = Math.max(0.85, Number((state.fontScale - 0.1).toFixed(2)));
    applyState();
  });

  incBtn.addEventListener("click", () => {
    state.fontScale = Math.min(1.35, Number((state.fontScale + 0.1).toFixed(2)));
    applyState();
  });

  spacingBtn.addEventListener("click", () => {
    state.wideSpacing = !state.wideSpacing;
    applyState();
  });

  rulerBtn.addEventListener("click", () => {
    state.ruler = !state.ruler;
    applyState();
  });

  themeBtn.addEventListener("click", () => {
    const idx = themes.indexOf(state.theme);
    state.theme = themes[(idx + 1) % themes.length];
    applyState();
  });

  resetBtn.addEventListener("click", () => {
    state = { fontScale: 1, wideSpacing: false, ruler: false, theme: "default" };
    applyState();
  });

  // Reading ruler vertical tracking
  window.addEventListener("mousemove", (event) => {
    if (!state.ruler || !ruler) return;
    ruler.style.top = `${event.clientY}px`;
  });

  window.addEventListener("touchmove", (event) => {
    if (!state.ruler || !ruler || !event.touches[0]) return;
    ruler.style.top = `${event.touches[0].clientY}px`;
  }, { passive: true });

  applyState();
}

/* 3. Accessible Tab Groups (RTL-friendly keyboard support) */
function initTabGroups() {
  document.querySelectorAll(".tabs-wrapper").forEach((wrapper) => {
    const tabs = Array.from(wrapper.querySelectorAll('[role="tab"]'));
    const panels = Array.from(wrapper.querySelectorAll('[role="tabpanel"]'));

    function activateTab(selectedTab) {
      tabs.forEach((tab) => {
        const isTarget = tab === selectedTab;
        tab.classList.toggle("active", isTarget);
        tab.setAttribute("aria-selected", String(isTarget));
      });

      panels.forEach((panel) => {
        const matches = panel.id === selectedTab.getAttribute("aria-controls");
        panel.classList.toggle("active", matches);
        if (matches) {
          panel.removeAttribute("hidden");
        } else {
          panel.setAttribute("hidden", "");
        }
      });
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activateTab(tab));

      tab.addEventListener("keydown", (event) => {
        let nextIndex = null;
        // In RTL, ArrowLeft moves forward and ArrowRight moves backward
        if (event.key === "ArrowLeft") nextIndex = (index + 1) % tabs.length;
        if (event.key === "ArrowRight") nextIndex = (index - 1 + tabs.length) % tabs.length;
        if (nextIndex !== null) {
          event.preventDefault();
          tabs[nextIndex].focus();
          activateTab(tabs[nextIndex]);
        }
      });
    });
  });
}

/* 4. Age-Grouped Warning Signs */
function initAgeSigns() {
  const buttons = document.querySelectorAll(".age-btn");
  const titleEl = document.getElementById("signs-title");
  const subtitleEl = document.getElementById("signs-subtitle");
  const listEl = document.getElementById("signs-list");

  if (!buttons.length || !titleEl || !listEl) return;

  const ageData = {
    early: {
      title: "גן חובה וכיתות א'–ב' (גילאי 5–8)",
      subtitle: "שלב רכישת אבני היסוד של הקריאה, הכתיבה והמספרים.",
      signs: [
        "קושי מתמשך בזיהוי חרוזים, פירוק מילים להברות או קישור בין שם האות לצליל שלה.",
        "החלפה חוזרת של אותיות או ספרות דומות מעבר לשלב ההתחלתי המקובל.",
        "קושי בזכירת סדר ימות השבוע, חודשים, או רצף מספרים בסיסי.",
        "הימנעות ממשחקי אותיות, צביעה, גזירה או כתיבה, או אחיזת עיפרון מאומצת מאוד.",
        "פער בולט בין סקרנות, שפה עשירה והבנה טובה לבין קושי משמעותי ברכישת הקריאה.",
        "קושי במעקב אחר הוראות בנות שניים-שלושה שלבים ברצף."
      ]
    },
    elementary: {
      title: "בית ספר יסודי — כיתות ג'–ו' (גילאי 8–12)",
      subtitle: "המעבר מ'ללמוד לקרוא' ל'לקרוא כדי ללמוד' והרחבת הדרישות הלימודיות.",
      signs: [
        "קריאה איטית או לא מדויקת שמקשה על הבנת טקסטים ארוכים יותר (גם כשהילד מבין היטב בעל-פה).",
        "שגיאות כתיב עקביות, קושי בהעתקה מהלוח או כתיבה מאומצת וקצרה מאוד.",
        "קושי בזכירת עובדות חשבוניות בסיסיות (כגון לוח הכפל) או בפתרון בעיות מילוליות.",
        "תסכול גבוה סביב שיעורי בית — משימות של 20 דקות נמשכות שעות.",
        "קושי בולט ברכישת שפה זרה (אנגלית) — זיהוי אותיות, צלילים וזכירת אוצר מילים.",
        "סימני מצוקה רגשית: 'אני טיפש', כאבי בטן לפני בית ספר, או התפרצויות כעס סביב למידה."
      ]
    },
    teen: {
      title: "חטיבת ביניים ותיכון (גילאי 12–18)",
      subtitle: "עלייה חדה בעומס הטקסטים, דרישה לכתיבה מובנית, סיכום ועצמאות לקראת בגרויות.",
      signs: [
        "תלמיד שמפגין הבנה עמוקה בשיעור ובעל-פה, אך ציוניו במבחנים כתובים נמוכים משמעותית.",
        "קושי בסיכום חומר, בזיהוי עיקר מטפל ובכתיבת חיבורים או תשובות מרובות פסקאות.",
        "סיום מבחנים בלחץ זמן קיצוני או אי-הספקת חלק ניכר מהשאלות.",
        "קושי בהתארגנות למבחנים גדולים, בניהול זמן ובפירוק עבודות ארוכות לשלבים.",
        "הימנעות מקריאת ספרים או טקסטים ארוכים, או תחושה מתמדת של 'שחיקה' מהלימודים.",
        "חרדת בחינות או ירידה במוטיבציה למרות רצון כן להצליח."
      ]
    },
    adult: {
      title: "סטודנטים, חיילים ובוגרים (גילאי 18+)",
      subtitle: "לקויות למידה שלא אובחנו בעבר מתגלות לעיתים לראשונה באקדמיה או במקום העבודה.",
      signs: [
        "קריאת מאמרים אקדמיים (במיוחד באנגלית) אורכת זמן כפול ומצריכה קריאה חוזרת של פסקאות.",
        "קושי בכתיבת מיילים מקצועיים, דוחות או עבודות סמינריוניות ללא עריכה אינטנסיבית.",
        "קושי בחישובים מהירים בראש, בניהול תקציב, בזכירת מספרים או בהערכת זמני נסיעה והגעה.",
        "עייפות קוגניטיבית חריגה בסוף יום עבודה או לימודים בגלל מאמץ פיצוי מתמיד.",
        "קושי לרשום הערות תוך כדי ישיבה או הרצאה בלי לאבד את חוט המחשבה.",
        "תחושת 'תסמונת המתחזה' או פחד מתמיד שייחשף קושי באיות, קריאה או ארגון."
      ]
    }
  };

  function renderAge(key) {
    const data = ageData[key];
    if (!data) return;
    titleEl.textContent = data.title;
    subtitleEl.textContent = data.subtitle;
    listEl.innerHTML = data.signs.map((item) => `<li>${item}</li>`).join("");
  }

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      renderAge(btn.dataset.age);
    });
  });

  renderAge("early");
}

/* 5. Interactive Myth vs. Fact Cards */
function initMythCards() {
  document.querySelectorAll(".myth-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      const answer = btn.nextElementSibling;
      const actionLabel = btn.querySelector(".myth-action");
      const isExpanded = btn.getAttribute("aria-expanded") === "true";

      btn.setAttribute("aria-expanded", String(!isExpanded));
      if (isExpanded) {
        answer.setAttribute("hidden", "");
        if (actionLabel) actionLabel.textContent = "לחצו לגלות את העובדה ←";
      } else {
        answer.removeAttribute("hidden");
        if (actionLabel) actionLabel.textContent = "הסתר הסבר ↑";
      }
    });
  });
}

/* 6. Scroll Spy for Top Navigation */
function initScrollSpy() {
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav-list a");
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
          });
        }
      });
    },
    { rootMargin: "-35% 0px -55% 0px" }
  );

  sections.forEach((section) => observer.observe(section));
}

/* 7. Community Talkbacks / Comments (Netlify Forms + comments.json) */
function initComments() {
  const form = document.getElementById("comments-form");
  const listEl = document.getElementById("comments-list");
  const countEl = document.getElementById("comments-count");
  const statusEl = document.getElementById("comment-status");
  const submitBtn = document.getElementById("comment-submit");
  if (!form || !listEl) return;

  const PENDING_KEY = "ld_guide_pending_comments_v1";
  let approvedComments = [];
  let pendingComments = [];

  try {
    const saved = JSON.parse(sessionStorage.getItem(PENDING_KEY));
    if (Array.isArray(saved)) pendingComments = saved;
  } catch {
    // Ignore storage access issues
  }

  function formatDate(isoOrText) {
    if (!isoOrText) return "";
    const date = new Date(isoOrText);
    if (Number.isNaN(date.getTime())) return isoOrText;
    return date.toLocaleDateString("he-IL", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  }

  function createCommentCard(item, isPending) {
    const card = document.createElement("article");
    card.className = isPending ? "comment-card comment-card-pending" : "comment-card";

    const header = document.createElement("div");
    header.className = "comment-card-header";

    const authorWrap = document.createElement("div");
    authorWrap.className = "comment-author-wrap";

    const nameEl = document.createElement("strong");
    nameEl.className = "comment-author";
    nameEl.textContent = item.name || "אנונימי";
    authorWrap.appendChild(nameEl);

    if (item.role) {
      const roleEl = document.createElement("span");
      roleEl.className = "comment-role-badge";
      roleEl.textContent = item.role;
      authorWrap.appendChild(roleEl);
    }

    if (isPending) {
      const pendingBadge = document.createElement("span");
      pendingBadge.className = "comment-pending-badge";
      pendingBadge.textContent = "ממתין לאישור";
      authorWrap.appendChild(pendingBadge);
    }

    header.appendChild(authorWrap);

    if (item.date) {
      const dateEl = document.createElement("time");
      dateEl.className = "comment-date";
      dateEl.textContent = formatDate(item.date);
      header.appendChild(dateEl);
    }

    const bodyEl = document.createElement("p");
    bodyEl.className = "comment-message";
    bodyEl.textContent = item.message || "";

    card.appendChild(header);
    card.appendChild(bodyEl);
    return card;
  }

  function renderComments() {
    listEl.innerHTML = "";
    const totalApproved = approvedComments.length;

    if (countEl) {
      countEl.textContent =
        totalApproved === 1 ? "תגובה אחת" : `${totalApproved} תגובות`;
    }

    if (!pendingComments.length && !approvedComments.length) {
      const empty = document.createElement("p");
      empty.className = "comments-empty";
      empty.textContent = "עדיין אין תגובות מאושרות — היו הראשונים לשתף או לשאול.";
      listEl.appendChild(empty);
      return;
    }

    pendingComments.forEach((item) => {
      listEl.appendChild(createCommentCard(item, true));
    });

    approvedComments.forEach((item) => {
      listEl.appendChild(createCommentCard(item, false));
    });
  }

  function showStatus(text, type) {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.className = `comment-status comment-status-${type}`;
    statusEl.removeAttribute("hidden");
  }

  fetch("comments.json", { cache: "no-store" })
    .then((res) => (res.ok ? res.json() : []))
    .then((data) => {
      if (Array.isArray(data)) {
        approvedComments = data;
      }
      renderComments();
    })
    .catch(() => {
      renderComments();
    });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const name = String(formData.get("name") || "").trim();
    const role = String(formData.get("role") || "").trim();
    const message = String(formData.get("message") || "").trim();

    if (!name || !message) {
      showStatus("נא למלא שם ותוכן תגובה לפני השליחה.", "error");
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "שולח...";
    }

    try {
      const encoded = new URLSearchParams(formData).toString();
      const response = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: encoded
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const newPending = {
        name,
        role,
        message,
        date: new Date().toISOString()
      };
      pendingComments = [newPending, ...pendingComments];

      try {
        sessionStorage.setItem(PENDING_KEY, JSON.stringify(pendingComments));
      } catch {
        // Ignore
      }

      form.reset();
      renderComments();
      showStatus(
        "תודה על תגובתך! התגובה נשלחה בהצלחה ותפורסם באתר לאחר אישור.",
        "success"
      );
    } catch {
      showStatus(
        "לא ניתן היה לשלוח את התגובה כרגע. ודאו שהאתר פועל דרך Netlify ושיש חיבור לרשת, ונסו שוב.",
        "error"
      );
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "שליחת תגובה לאישור";
      }
    }
  });
}

