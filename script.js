(() => {
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2800);
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    document.execCommand("copy");
    helper.remove();
  }

  // Mobile navigation drawer
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      mobileMenu.hidden = expanded;
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileMenu.hidden = true;
      });
    });
  }

  // Copy email buttons
  document.querySelectorAll(".copy-email-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const email = btn.dataset.email || "ugayjannie@gmail.com";
      const label = btn.querySelector(".copy-label");
      const original = label ? label.textContent : "";

      try {
        await copyText(email);
        if (label) label.textContent = "Copied!";
        showToast(`Copied ${email} to clipboard`);
        window.setTimeout(() => {
          if (label) label.textContent = original;
        }, 2000);
      } catch {
        showToast(`Email: ${email}`);
      }
    });
  });

  // Skills filter tabs
  const tabButtons = document.querySelectorAll(".tab-btn");
  const skillCards = document.querySelectorAll("#skills-grid .skill-card");

  tabButtons.forEach((tab) => {
    tab.addEventListener("click", () => {
      const selected = tab.dataset.tab || "all";

      tabButtons.forEach((item) => {
        const active = item === tab;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
      });

      skillCards.forEach((card) => {
        const matches = selected === "all" || card.dataset.category === selected;
        card.hidden = !matches;
      });
    });
  });

  // Contact form: compose mailto or copy brief
  const inquiryForm = document.getElementById("inquiry-form");
  const copyBriefBtn = document.getElementById("copy-brief-btn");
  const feedbackEl = document.getElementById("form-feedback");

  function buildInquiryPayload() {
    const name = document.getElementById("client-name")?.value.trim() || "";
    const supportType = document.getElementById("support-type")?.value || "Virtual Assistant Support";
    const message = document.getElementById("client-message")?.value.trim() || "";

    if (!name || !message) {
      return null;
    }

    const subject = `VA Inquiry (${supportType}) — from ${name}`;
    const body = [
      `Hi Jannie,`,
      ``,
      `Name: ${name}`,
      `Support Needed: ${supportType}`,
      ``,
      `Details:`,
      message,
    ].join("\n");

    return { subject, body };
  }

  if (inquiryForm) {
    inquiryForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const payload = buildInquiryPayload();
      if (!payload) {
        if (feedbackEl) feedbackEl.textContent = "Please enter your name and project details first.";
        return;
      }

      const mailtoUrl = `mailto:ugayjannie@gmail.com?subject=${encodeURIComponent(payload.subject)}&body=${encodeURIComponent(payload.body)}`;
      if (feedbackEl) {
        feedbackEl.textContent = "Opening your email app with the pre-filled inquiry...";
      }
      window.location.href = mailtoUrl;
    });
  }

  if (copyBriefBtn) {
    copyBriefBtn.addEventListener("click", async () => {
      const payload = buildInquiryPayload();
      if (!payload) {
        if (feedbackEl) feedbackEl.textContent = "Please enter your name and project details to copy the brief.";
        return;
      }

      const fullText = `To: ugayjannie@gmail.com\nSubject: ${payload.subject}\n\n${payload.body}`;
      try {
        await copyText(fullText);
        if (feedbackEl) feedbackEl.textContent = "Inquiry brief copied—paste it into any email or messaging app.";
        showToast("Inquiry brief copied to clipboard");
      } catch {
        if (feedbackEl) feedbackEl.textContent = "Could not access clipboard automatically.";
      }
    });
  }
})();
