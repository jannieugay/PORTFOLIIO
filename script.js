(() => {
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

  // Smooth scrolling marquee ribbon (inspired by Cindy Zhu's ribbon motion)
  function initRibbons() {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    document.querySelectorAll(".growth-ribbon").forEach((ribbon) => {
      const track = ribbon.querySelector(".growth-ribbon-track");
      const first = ribbon.querySelector(".growth-ribbon-copy");
      if (!track || !first) return;

      function sync() {
        ribbon.classList.toggle("is-moving", !motion.matches);
        if (motion.matches) {
          ribbon.querySelectorAll(".growth-ribbon-duplicate").forEach((node) => node.remove());
          return;
        }

        const width = first.getBoundingClientRect().width;
        if (!width) return;

        const needed = Math.max(2, Math.ceil(ribbon.clientWidth / width) + 1);
        while (track.children.length < needed) {
          const copy = first.cloneNode(true);
          copy.classList.add("growth-ribbon-duplicate");
          track.append(copy);
        }
        while (track.children.length > needed) {
          track.lastElementChild.remove();
        }

        ribbon.style.setProperty("--ribbon-step", `${width}px`);
        ribbon.style.setProperty("--ribbon-duration", `${Math.max(18, width / 38)}s`);
      }

      sync();
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(sync);
      }
      window.addEventListener("resize", sync);
      motion.addEventListener("change", sync);
    });
  }

  initRibbons();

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
  const skillCards = document.querySelectorAll("#skills-grid .fcard");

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

  // Quick availability ping form in Modern Love section
  const quickPingForm = document.getElementById("quick-ping-form");
  if (quickPingForm) {
    quickPingForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = document.getElementById("quick-task-input");
      const task = input ? input.value.trim() : "";
      if (!task) {
        showToast("Tell Jannie briefly what VA support you need.");
        if (input) input.focus();
        return;
      }

      const subject = `VA Support Inquiry — ${task.slice(0, 60)}`;
      const body = `Hi Jannie,\n\nI'm looking for Virtual Assistant support with:\n${task}\n\nLet's connect!`;
      window.location.href = `mailto:ugayjannie@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }

  // Closing contact form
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
      "Hi Jannie,",
      "",
      `Name: ${name}`,
      `Support Needed: ${supportType}`,
      "",
      "Details:",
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
