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
  initGuideBot();
  initHeroStory();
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

/* 8. Instant Q&A Guide Bot (Client-Side Hebrew Retrieval from Site Content) */
function initGuideBot() {
  const launcher = document.getElementById("bot-launcher");
  const panel = document.getElementById("bot-panel");
  const closeBtn = document.getElementById("bot-close");
  const messagesEl = document.getElementById("bot-messages");
  const form = document.getElementById("bot-form");
  const input = document.getElementById("bot-input");
  const suggestions = document.getElementById("bot-suggestions");

  if (!launcher || !panel || !messagesEl || !form || !input) return;

  const kb = [
    {
      id: "malal-vs-regional",
      keywords: ["מלקויות", "מלקות", "ללמידה", "מלל", "מחוזית", "ועדת", "ועדה", "התאמות", "שפח", "סמל", "ערר", "ערעור", "רשות", "רשויות", "חריגים", "מועדי", "הגשה"],
      phrases: ["מלקויות ללמידה", "מלקות ללמידה", "ועדת התאמות", "ועדה מחוזית", "תיק סמל", "ערר מלל"],
      answer:
        "סל ההתאמות זהה בכל הארץ, אך מסלול האישור תלוי בשאלה האם חטיבת הביניים פועלת בתוכנית \"מלקויות ללמידה\" (מל\"ל):\n" +
        "• ברשויות שבתוכנית מל\"ל: מתקיים מעקב מתועד בחט\"ב (תיק סמ\"ל) והפניה בכיתה ט' לאבחון מסובסד במערך מל\"ל בשפ\"ח. ההתאמות עוברות אוטומטית לתיכון — ואין להגיש לוועדה מחוזית (ערר מוגש במחצית א' של י').\n" +
        "• ברשויות שאינן בתוכנית: מבצעים אבחון פרטי (או במלגת אבחון דרך ביה\"ס), ועדה בית-ספרית מאשרת רמה 1 ומגישה לוועדת התאמות מחוזית עבור רמות 2–3 (שני מועדים בכיתה י': דצמבר/ינואר ויוני; ערעור לוועדת ערעורים עליונה).",
      sectionId: "assessment",
      sectionLabel: "מעבר להשוואה המלאה: מל\"ל מול ועדה מחוזית"
    },
    {
      id: "levels",
      keywords: ["רמה", "רמות", "התאמות", "התאמה", "היבחנות", "בגרות", "בגרויות", "הארכת", "תוספת", "זמן", "25", "הגדלת", "השמעה", "הקראה", "הקלדה", "itest", "מותאם", "בעל", "פה", "הקלטה", "שגיאות", "כתיב", "נוסחאות", "המרת"],
      phrases: ["תוספת זמן", "הארכת זמן", "מבחן מותאם", "בעל פה", "שגיאות כתיב", "דף נוסחאות", "השמעת שאלון", "הקלדת תשובות", "רמה 1", "רמה 2", "רמה 3"],
      answer:
        "משרד החינוך מחלק את ההתאמות בבגרויות ל-3 רמות (תקפות עד גיל 25):\n" +
        "• רמה 1 (סמכות ועדה בית-ספרית, ללא חובת אבחון): הארכת זמן 25% והגדלת שאלון. (דף נוסחאות מורחב במתמטיקה פתוח לכלל התלמידים בתוכנית החדשה).\n" +
        "• רמה 2 (ועדה מחוזית/מל\"ל, אבחון דידקטי או פסיכודידקטי): השמעת שאלון (iTest/MP3), הקלדת תשובות (iTest בלבד), שילוב השמעה+הקלדה באנגלית (עדכון תשפ\"ה–תשפ\"ו), והתעלמות משגיאות כתיב בשפות בלבד כנלווית.\n" +
        "• רמה 3 (ועדה מחוזית/מל\"ל, אבחון פסיכודידקטי): מבחן מותאם, היבחנות בעל-פה (חדש מתשפ\"ו: בהקלטה עצמית ב-iTest במקצועות רבי מלל), מתוקשב באנגלית (השמעה+הקלטה) והמרת מתמטיקה. אין כפל רמה 3 באותו מקצוע.",
      sectionId: "assessment",
      sectionLabel: "לפירוט המלא של 3 רמות ההתאמות"
    },
    {
      id: "criteria",
      keywords: ["קריטריונים", "תנאים", "תנאי", "זכאות", "זכאי", "לקבל", "משווים", "משווה", "מבחן", "rti", "תיעוד", "סודיות"],
      phrases: ["תנאי סף", "מבחנים משווים", "מי זכאי", "קריטריונים לקבלת"],
      answer:
        "אישור התאמות אינו אוטומטי רק מעצם האבחון, ומחייב 4 תנאי סף עיקריים:\n" +
        "1. מקור נוירו-התפתחותי ותפקוד תלמידאי תקין (הידע קיים בכיתה, והקושי אינו חסך לימודי או היעדרויות).\n" +
        "2. מיצוי התערבות חינוכית ותיעוד מתמשך (מודל RTI), חוות דעת רוב המורים ותעודות.\n" +
        "3. מבחנים משווים ברמות 2–3 (אותו מבחן עם ובלי התאמה) המוכיחים פער מהותי באיכות התשובה והציון.\n" +
        "4. אבחון תקף (מ-1.7 של סיום כיתה ו' ואילך), הסכמת לפחות 3 חברי ועדה בית-ספרית וחתימת הורים על ויתור סודיות.",
      sectionId: "assessment",
      sectionLabel: "לקריטריונים המלאים לקבלת התאמות"
    },
    {
      id: "assessment-types",
      keywords: ["אבחון", "דידקטי", "פסיכודידקטי", "פסיכולוג", "מאבחן", "תוקף", "מתי", "גיל", "כיתה", "מתל", "אקדמיה", "סטודנטים"],
      phrases: ["אבחון דידקטי", "אבחון פסיכודידקטי", "מאיזה גיל", "תוקף אבחון"],
      answer:
        "• אבחון דידקטי (מאבחן דידקטי מוסמך): ממפה מיומנויות למידה ומשמש בסיס להתאמות ברמה 2.\n" +
        "• אבחון פסיכודידקטי (פסיכולוג חינוכי מומחה, או פסיכולוגי+דידקטי): כולל הערכה קוגניטיבית ורגשית ומאפשר בקשת כל הרמות כולל רמה 3.\n" +
        "• תוקף וגיל: אבחון רשמי נעשה לרוב מאמצע/סוף כיתה ב'; לבגרויות תקף אבחון שנערך החל מ-1.7 של סיום כיתה ו'. באקדמיה רוב המוסדות מכירים באבחון מת\"ל.",
      sectionId: "assessment",
      sectionLabel: "להשוואה בין אבחון דידקטי לפסיכודידקטי"
    },
    {
      id: "adhd",
      keywords: ["קשב", "ריכוז", "adhd", "היפראקטיביות", "פעלתנות", "אימפולסיביות", "היפר", "פוקוס", "תרופה", "תרופתי", "ריטלין", "נוירולוג", "פסיכיאטר", "רופא"],
      phrases: ["הפרעת קשב", "הפרעות קשב", "היפר פוקוס", "טיפול תרופתי", "אבחון קשב"],
      answer:
        "הפרעת קשב ופעלתנות יתר (ADHD) היא הפרעה נוירו-התפתחותית בוויסות הקשב ובתפקודים הניהוליים (כ-5%–10% מהילדים, ויש לה חפיפה של 30%–50% עם לקויות למידה). היא כוללת ליקוי בקשב (גם בלי היפראקטיביות — שכיח במיוחד אצל בנות), פעלתנות יתר/אימפולסיביות, ולעיתים היפר-פוקוס בנושאים מרתקים.\n" +
        "לפי חוזר משרד הבריאות (15/2021), אבחון ADHD מבוצע רק ע\"י רופא מומחה (נוירולוג/פסיכיאטר/רופא ילדים שהוכשר) או פסיכולוג מומחה שהתמחה בתחום (עם הפניה לרופא). אין תרופה ללקות למידה עצמה, אך ב-ADHD טיפול בקשב לצד אסטרטגיות למידה יכול לעזור מאוד.",
      sectionId: "adhd-ef",
      sectionLabel: "למקטע הפרעת קשב ותפקודים ניהוליים"
    },
    {
      id: "executive-functions",
      keywords: ["תפקודים", "ניהוליים", "זיכרון", "עבודה", "התנעה", "דחיינות", "תכנון", "תעדוף", "ניהול", "זמן", "עיוורון", "ויסות", "בקרה", "ארגון"],
      phrases: ["תפקודים ניהוליים", "זיכרון עבודה", "ניהול זמן", "עיוורון זמן", "בקרה עצמית"],
      answer:
        "תפקודים ניהוליים הם \"מגדל הפיקוח\" של המוח שאחראי על הוצאה לפועל של הלמידה. 6 המרכזיים שבהם:\n" +
        "1. זיכרון עבודה (החזקת מידע בראש בזמן פעולה)\n" +
        "2. התנעה ויוזמה (התגברות על \"חיכוך התנעה\" ודחיינות)\n" +
        "3. תכנון ותעדוף (פירוק משימות והבחנה בין עיקר לטפל)\n" +
        "4. ניהול זמן (התמודדות עם \"עיוורון זמן\")\n" +
        "5. עיכוב תגובה וויסות רגשי\n" +
        "6. בקרה עצמית וארגון (צמצום טעויות היסח דעת וארגון ציוד).",
      sectionId: "adhd-ef",
      sectionLabel: "לפירוט 6 התפקודים הניהוליים"
    },
    {
      id: "strategies-read-adhd",
      keywords: ["קריאה", "קשב", "דיסלקציה", "adhd", "שורה", "פסקה", "הקראה", "שילוב", "וגם", "סרגל", "קולי"],
      phrases: ["קריאה וקשב", "קריאה וגם קשב", "קריאה ו-adhd", "דיסלקציה וקשב", "דיסלקציה ו-adhd", "קושי בקריאה ובקשב"],
      answer:
        "בשילוב של קושי בקריאה (דיסלקציה) והפרעת קשב (ADHD) מומלץ לשלב 3 כלים מרכזיים:\n" +
        "1. קריאה דו-ערוצית: האזנה להקראת הטקסט (ספר קולי / TTS) תוך כדי מעקב בעיניים עם סרגל קריאה — מורידה עומס פענוח ונועלת את הקשב על השורה.\n" +
        "2. מנות קצרות + כותרת שוליים: עצירה בסוף כל פסקה, סימון מילת מפתח וכתיבת כותרת של 3 מילים בצד.\n" +
        "3. שאלות קודם + צמצום עומס חזותי: לקרוא את השאלות לפני הטקסט, להסתיר את המשך הדף ולהגדיל גופן וריווח.",
      sectionId: "adhd-ef",
      sectionLabel: "לטאב אסטרטגיות לקריאה + קשב"
    },
    {
      id: "strategies-write-adhd",
      keywords: ["כתיבה", "קשב", "דיסגרפיה", "adhd", "הקלדה", "הכתבה", "פסקאות", "ארגון", "הבעה", "דף", "ריק"],
      phrases: ["כתיבה וקשב", "כתיבה וגם קשב", "דיסגרפיה וקשב", "דיסגרפיה ו-adhd", "קושי בכתיבה ובקשב"],
      answer:
        "בשילוב של קושי בכתיבה (דיסגרפיה) וקשב/תפקודים ניהוליים:\n" +
        "1. הפרדה בין חשיבה לעריכה: קודם שפיכת רעיונות או הכתבה קולית (Speech-to-Text) בלי לעצור לשגיאות כתיב, ורק בסוף סידור והגהה.\n" +
        "2. תבניות כתיבה מוכנות (טענה ← הסבר ← דוגמה ← סיכום) ומחסן מילות קישור למניעת \"דף ריק\".\n" +
        "3. הקלדה במחשב + כתיבת שלד של 3 נקודות לפני שמתחילים לכתוב.",
      sectionId: "adhd-ef",
      sectionLabel: "לטאב אסטרטגיות לכתיבה + קשב"
    },
    {
      id: "strategies-math-adhd",
      keywords: ["חשבון", "מתמטיקה", "קשב", "דיסקלקוליה", "adhd", "זיכרון", "עבודה", "צבעים", "אומדן", "היסח", "דעת"],
      phrases: ["חשבון וקשב", "מתמטיקה וקשב", "דיסקלקוליה וקשב", "חשבון וזיכרון עבודה", "קושי בחשבון ובקשב"],
      answer:
        "בשילוב של קושי בחשבון (דיסקלקוליה) וקשב/זיכרון עבודה:\n" +
        "1. קידוד צבעים ושלבים ממוספרים (+ בירוק, − באדום) במחברת משבצות מרווחת עם שורה ריקה בין שלבים.\n" +
        "2. החצנת שלבי ביניים — לא לחשב בראש, אלא לרשום כל תוצאת ביניים על הדף.\n" +
        "3. סקיצה חזותית לבעיות מילוליות + בדיקת סבירות בסוף (\"האם התוצאה הגיונית?\").",
      sectionId: "adhd-ef",
      sectionLabel: "לטאב אסטרטגיות לחשבון + קשב"
    },
    {
      id: "strategies",
      keywords: ["אסטרטגיות", "אסטרטגיה", "למידה", "פומודורו", "5", "דקות", "פירוק", "מיקרו", "צעדים", "צקליסט", "רשימות", "מפת", "חשיבה", "פיצוח", "אקטיבית", "body", "doubling", "הסחות", "להתרכז", "איך", "ללמוד", "אנגלית", "שפות"],
      phrases: ["אסטרטגיות למידה", "כלל 5 הדקות", "פירוק משימות", "פיצוח שאלה", "למידה אקטיבית", "איך להתרכז"],
      answer:
        "אסטרטגיות למידה מותאמות לפי אתגר ושילובי קשיים:\n" +
        "• לקשב והתנעה: כלל 5 הדקות, פומודורו קצר (15–25 דקות + הפסקת תנועה), Body Doubling וטלפון בחדר אחר.\n" +
        "• לתכנון וארגון: פירוק למיקרו-צעדים (Chunking), החצנת זיכרון (Checklists) ומפת חשיבה לפני כתיבה.\n" +
        "• לשילובי לקויות (קריאה+קשב, כתיבה+קשב, חשבון+קשב ואנגלית): קריאה דו-ערוצית, הפרדת חשיבה מעריכה, קידוד צבעים במתמטיקה, לימוד 5–7 מילים באנגלית עם הגייה ותמונה, וצ'קליסט בקרה ב-5 הדקות האחרונות של המבחן.",
      sectionId: "adhd-ef",
      sectionLabel: "לכל 6 טאבי אסטרטגיות הלמידה"
    },
    {
      id: "dyslexia",
      keywords: ["דיסלקציה", "דיסלקסיה", "קריאה", "פענוח", "פונולוגית", "הבנת", "הנקרא"],
      phrases: ["מהי דיסלקציה", "קושי בקריאה"],
      answer:
        "דיסלקציה היא לקות ספציפית בקריאה (השכיחה ביותר — כ-80% מלקויות הלמידה). מקורה בקושי בעיבוד צלילי השפה (מודעות פונולוגית) ובקישור מהיר בין אותיות לצלילים. כשהאנרגיה מושקעת בפענוח הטכני, נפגעת השטף והבנת הנקרא — אף שהבנה משמיעה לרוב תקינה ואף גבוהה.",
      sectionId: "types",
      sectionLabel: "למידע המלא על דיסלקציה"
    },
    {
      id: "dysgraphia",
      keywords: ["דיסגרפיה", "כתיבה", "כתב", "יד", "איות", "הבעה", "בכתב", "גרפומוטורי"],
      phrases: ["מהי דיסגרפיה", "קושי בכתיבה"],
      answer:
        "דיסגרפיה היא לקות ספציפית בכתיבה שיכולה להתבטא במישור הגרפומוטורי (כתיבה איטית, מאומצת או לא קריאה), במישור האורתוגרפי (שגיאות כתיב עקביות) או בהבעה בכתב (ארגון רעיונות לפסקאות). דרכי עקיפה יעילות כוללות הקלדה, הכתבה קולית ומפות חשיבה.",
      sectionId: "types",
      sectionLabel: "למידע המלא על דיסגרפיה"
    },
    {
      id: "dyscalculia",
      keywords: ["דיסקלקוליה", "חשבון", "מתמטיקה", "מספרים", "כפל", "לוח", "חישוב", "כמויות"],
      phrases: ["מהי דיסקלקוליה", "קושי בחשבון", "קושי במתמטיקה"],
      answer:
        "דיסקלקוליה היא לקות ספציפית בחשבון המתבטאת בקושי ב\"תחושת מספר\" ואומדן כמויות, בזכירת עובדות חשבוניות (כמו לוח הכפל) ובביצוע רצף חישובים. מסייעים במיוחד המחשה חזותית ורב-חושית, קישור לחיי היומיום, מחשבון, הפחתת לחץ זמן ובמקרים חמורים ונדירים — המרת מתמטיקה במקצוע מדעי.",
      sectionId: "types",
      sectionLabel: "למידע המלא על דיסקלקוליה"
    },
    {
      id: "emotions",
      keywords: ["רגשי", "רגשית", "תסכול", "דימוי", "עצמי", "חרדה", "הימנעות", "בטחון", "ביטחון", "כאבי", "בטן", "דיכאון", "עצלן"],
      phrases: ["ההיבט הרגשי", "מעגל התסכול", "דימוי עצמי"],
      answer:
        "לקות למידה משפיעה עמוקות גם על העולם הרגשי: מאמץ גבוה לצד תוצאות מאכזבות עלול ליצור \"מעגל תסכול\" — פגיעה בדימוי העצמי, חרדה ממבחנים והימנעות (שלעיתים מתפרשת בטעות כעצלנות). שבירת המעגל מתחילה בהסבר מותאם-גיל, הפרדה בין יכולת ללקות, והענקת כלים להצלחה.",
      sectionId: "emotions",
      sectionLabel: "למקטע ההיבט הרגשי"
    },
    {
      id: "signs",
      keywords: ["סימנים", "זיהוי", "גן", "יסודי", "חטיבה", "תיכון", "מבוגרים", "גיל", "לזהות"],
      phrases: ["סימני זיהוי", "סימנים לפי גיל", "איך מזהים"],
      answer:
        "סימני זיהוי משתנים לפי גיל: בגן חובה וא'–ב' — קושי בחריזה, קישור אות-צליל והימנעות מאותיות; ביסודי (ג'–ו') — קריאה איטית, שגיאות כתיב עקביות, קושי בלוח הכפל ושיעורי בית ממושכים; בחט\"ב/תיכון — פער חד בין הבנה בעל-פה לציונים בכתב ועומס סיכום; ובמבוגרים — עייפות מקריאה וקושי בהתארגנות.",
      sectionId: "signs",
      sectionLabel: "לסימני זיהוי לפי קבוצת גיל"
    },
    {
      id: "tools",
      keywords: ["הורים", "הורה", "מורים", "מורה", "כיתה", "בית", "כלים", "טיפים", "לעזור", "איך"],
      phrases: ["כלים להורים", "כלים למורים", "איך לעזור"],
      answer:
        "המדריך כולל כלים מעשיים לפי קהל יעד:\n" +
        "• להורים: שיח מבוסס חמלה והפרדה בין הילד לקושי, שגרת שיעורי בית רגועה ושמירה על תחום חוזק.\n" +
        "• למורים: הוראות קצרות וממוספרות, שמירה על כבוד התלמיד (לא לקרוא בקול בהפתעה) והפרדה בין תוכן לצורה.\n" +
        "• ללומדים: סנגור עצמי, טכנולוגיה מסייעת, למידה אקטיבית במקטעים וניצול מרכזי תמיכה.",
      sectionId: "tools",
      sectionLabel: "למקטע הכלים המעשיים"
    },
    {
      id: "hereditary",
      keywords: ["תורשה", "גנטי", "גנטיקה", "עובר", "תורשתי", "משפחה"],
      phrases: ["עוברת בתורשה", "מרכיב גנטי"],
      answer:
        "כן, ללקויות למידה ולהפרעת קשב יש מרכיב גנטי-תורשתי משמעותי. אם להורה או לאח יש לקות למידה או ADHD, הסיכוי אצל הילד גבוה יותר — וזו דווקא הזדמנות לזיהוי מוקדם ולחיבור רגשי מעצים.",
      sectionId: "faq",
      sectionLabel: "לשאלות הנפוצות"
    }
  ];

  function normalizeHe(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[\u0591-\u05C7]/g, "")
      .replace(/["'״׳.,?!:;()\-–—/\\]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function tokenizeHe(text) {
    const norm = normalizeHe(text);
    if (!norm) return [];
    const tokens = [];
    norm.split(" ").forEach((word) => {
      if (word.length < 2) return;
      tokens.push(word);
      if (word.length > 3 && /^[הובלמכש]/.test(word)) {
        tokens.push(word.slice(1));
      }
      if (word.length > 4 && /^(וה|וב|ול|ומ|שה|שב|של|מה|לה|בה|כשה)/.test(word)) {
        tokens.push(word.slice(2));
      }
    });
    return Array.from(new Set(tokens));
  }

  function searchDomFallback(tokens) {
    const sections = Array.from(document.querySelectorAll("main section[id]"));
    let best = null;

    sections.forEach((sec) => {
      const id = sec.getAttribute("id");
      if (!id || id === "comments") return;
      const heading = sec.querySelector("h2")?.textContent?.trim() || "מידע באתר";
      const paragraphs = Array.from(sec.querySelectorAll("p, li, .acc-chip span, .faq-body p"));

      paragraphs.forEach((el) => {
        const text = el.textContent.trim();
        if (text.length < 25) return;
        const normText = normalizeHe(text);
        let score = 0;
        tokens.forEach((tok) => {
          if (tok.length >= 3 && normText.includes(tok)) score += 2;
        });
        if (score > 0 && (!best || score > best.score)) {
          best = { score, text, sectionId: id, sectionLabel: `מעבר למקטע: ${heading}` };
        }
      });
    });

    if (best && best.score >= 4) {
      return {
        answer: `מתוך המדריך באתר:\n${best.text}`,
        sectionId: best.sectionId,
        sectionLabel: best.sectionLabel
      };
    }
    return null;
  }

  function findAnswer(query) {
    const normQuery = normalizeHe(query);
    const tokens = tokenizeHe(query);

    let bestEntry = null;
    let bestScore = 0;

    kb.forEach((entry) => {
      let score = 0;
      (entry.phrases || []).forEach((phrase) => {
        if (normQuery.includes(normalizeHe(phrase))) score += 6;
      });
      (entry.keywords || []).forEach((kw) => {
        const nkw = normalizeHe(kw);
        if (tokens.includes(nkw)) {
          score += 3;
        } else if (nkw.length >= 4 && tokens.some((t) => t.includes(nkw) || nkw.includes(t))) {
          score += 1.5;
        }
      });

      if (score > bestScore) {
        bestScore = score;
        bestEntry = entry;
      }
    });

    if (bestEntry && bestScore >= 3) {
      return bestEntry;
    }

    const domMatch = searchDomFallback(tokens);
    if (domMatch) return domMatch;

    return {
      answer:
        "לא מצאתי תשובה מדויקת לשאלה הזו במדריך. נסו לנסח עם מילות מפתח כמו: התאמות בגרות, מלקויות ללמידה, ועדה מחוזית, ADHD, תפקודים ניהוליים, אסטרטגיות למידה, דיסלקציה או אבחון פסיכודידקטי — או השאירו שאלה במקטע התגובות למטה.",
      sectionId: "comments",
      sectionLabel: "מעבר למקטע התגובות והשאלות"
    };
  }

  function appendMessage(sender, text, linkData) {
    const bubble = document.createElement("div");
    bubble.className = `bot-msg bot-msg-${sender}`;

    const textEl = document.createElement("div");
    textEl.className = "bot-msg-text";
    textEl.textContent = text;
    bubble.appendChild(textEl);

    if (linkData && linkData.sectionId) {
      const link = document.createElement("a");
      link.className = "bot-jump-link";
      link.href = `#${linkData.sectionId}`;
      link.textContent = `← ${linkData.sectionLabel}`;
      link.addEventListener("click", () => {
        if (window.innerWidth <= 680) {
          closeBot();
        }
      });
      bubble.appendChild(link);
    }

    messagesEl.appendChild(bubble);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function handleQuestion(rawQuestion) {
    const q = rawQuestion.trim();
    if (!q) return;

    appendMessage("user", q);
    input.value = "";

    const reply = findAnswer(q);
    window.setTimeout(() => {
      appendMessage("bot", reply.answer, reply);
    }, 150);
  }

  function openBot() {
    panel.removeAttribute("hidden");
    launcher.setAttribute("aria-expanded", "true");
    input.focus();
  }

  function closeBot() {
    panel.setAttribute("hidden", "");
    launcher.setAttribute("aria-expanded", "false");
    launcher.focus();
  }

  launcher.addEventListener("click", () => {
    if (panel.hasAttribute("hidden")) {
      openBot();
    } else {
      closeBot();
    }
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", closeBot);
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hasAttribute("hidden")) {
      closeBot();
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    handleQuestion(input.value);
  });

  if (suggestions) {
    suggestions.querySelectorAll(".bot-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        handleQuestion(chip.dataset.q || chip.textContent);
      });
    });
  }

  appendMessage(
    "bot",
    "שלום! אני עוזר המדריך. אפשר לשאול אותי במיידי על התאמות משרד החינוך, תוכנית מלקויות ללמידה, הפרעות קשב (ADHD), תפקודים ניהוליים, אסטרטגיות למידה או אבחונים."
  );
}

/* 9. Hero Animated 3-Scene Pixar Story Player */
function initHeroStory() {
  const card = document.getElementById("hero-story-card");
  const toggleBtn = document.getElementById("hero-anim-toggle");
  const stepTagEl = document.getElementById("story-step-tag");
  const storyLineEl = document.getElementById("hero-story-line");
  if (!card || !toggleBtn) return;

  const slides = Array.from(card.querySelectorAll(".story-slide"));
  const progBtns = Array.from(card.querySelectorAll(".story-prog-btn"));
  if (!slides.length) return;

  const scenes = [
    {
      tag: "סצנה 1 מתוך 3 • יוצאים לדרך",
      text: "כל לומד יוצא לדרך עם הכלי שהכי מתאים למוח שלו — ספר, אוזניות או מפת חשיבה."
    },
    {
      tag: "סצנה 2 מתוך 3 • שבילים שונים",
      text: "השבילים שונים והקצב שונה — אבל כשמתאימים את הדרך, הביטחון והעצמאות צומחים."
    },
    {
      tag: "סצנה 3 מתוך 3 • אותה פסגה",
      text: "קצב שונה ודרך שונה — ובסוף כולם נפגשים וחוגגים באותה פסגה!"
    }
  ];

  const DURATION_MS = 5000;
  let current = 0;
  let paused = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let timerId = null;

  function showScene(index) {
    current = (index + slides.length) % slides.length;

    slides.forEach((slide, i) => {
      const isActive = i === current;
      slide.classList.toggle("active", isActive);
      // Restart Ken Burns smoothly when re-entering a slide
      if (isActive) {
        const img = slide.querySelector("img");
        if (img) {
          img.style.animation = "none";
          void img.offsetWidth;
          img.style.animation = "";
        }
      }
    });

    progBtns.forEach((btn, i) => {
      btn.classList.remove("active", "done");
      if (i < current) btn.classList.add("done");
      if (i === current) {
        void btn.offsetWidth;
        btn.classList.add("active");
      }
    });

    if (stepTagEl && scenes[current]) stepTagEl.textContent = scenes[current].tag;
    if (storyLineEl && scenes[current]) storyLineEl.textContent = scenes[current].text;
  }

  function startTimer() {
    stopTimer();
    timerId = window.setInterval(() => {
      showScene(current + 1);
    }, DURATION_MS);
  }

  function stopTimer() {
    if (timerId) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  function applyPauseState() {
    if (paused) {
      card.classList.add("anim-paused");
      toggleBtn.textContent = "הפעל ▶";
      toggleBtn.setAttribute("aria-pressed", "true");
      stopTimer();
    } else {
      card.classList.remove("anim-paused");
      toggleBtn.textContent = "השהה ⏸";
      toggleBtn.setAttribute("aria-pressed", "false");
      startTimer();
    }
  }

  toggleBtn.addEventListener("click", () => {
    paused = !paused;
    applyPauseState();
  });

  progBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.goto);
      if (!Number.isNaN(idx)) {
        showScene(idx);
        if (!paused) startTimer();
      }
    });
  });

  showScene(0);
  applyPauseState();
}


