(() => {
  const OWNER_EMAIL = "ugayjannie@gmail.com";
  const FORMSUBMIT_AJAX_URL = `https://formsubmit.co/ajax/${OWNER_EMAIL}`;
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 3200);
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

  // Smooth scrolling marquee ribbon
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
      const email = btn.dataset.email || OWNER_EMAIL;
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

  /**
   * Sends a contact inquiry automatically to ugayjannie@gmail.com via FormSubmit AJAX.
   * Falls back to opening the user's email app if opened from file:// or offline.
   */
  async function sendViaFormSubmit({ form, submitBtn, feedbackEl, payload, mailtoSubject, mailtoBody }) {
    const setFeedback = (msg) => {
      if (feedbackEl) feedbackEl.textContent = msg;
    };

    if (window.location.protocol === "file:") {
      setFeedback("Direct sending requires an http(s) site (like GitHub Pages). Opening your email app instead...");
      window.location.href = `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(mailtoSubject)}&body=${encodeURIComponent(mailtoBody)}`;
      return;
    }

    const originalLabel = submitBtn ? submitBtn.textContent : "";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
    }
    setFeedback("Sending your message to Jannie...");

    try {
      const response = await fetch(FORMSUBMIT_AJAX_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          ...payload,
          _template: "table",
        }),
      });

      const result = await response.json().catch(() => ({}));
      const succeeded = response.ok && (result.success === true || result.success === "true");

      if (!succeeded) {
        throw new Error(result.message || `Request failed (${response.status})`);
      }

      form.reset();
      setFeedback(`Sent! Your inquiry was delivered to ${OWNER_EMAIL}.`);
      showToast("Message sent to Jannie's email!");
    } catch (err) {
      const reason = err instanceof Error && err.message ? err.message : "Network error";
      setFeedback(`Could not auto-send right now (${reason}). Please use Copy brief or email ${OWNER_EMAIL} directly.`);
      showToast("Auto-send failed — try Copy brief");
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
      }
    }
  }

  // Quick availability form
  const quickPingForm = document.getElementById("quick-ping-form");
  const quickFeedback = document.getElementById("quick-feedback");
  if (quickPingForm) {
    quickPingForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const emailInput = document.getElementById("quick-email-input");
      const taskInput = document.getElementById("quick-task-input");
      const submitBtn = quickPingForm.querySelector('button[type="submit"]');

      const email = emailInput ? emailInput.value.trim() : "";
      const task = taskInput ? taskInput.value.trim() : "";

      if (!EMAIL_RE.test(email)) {
        if (quickFeedback) quickFeedback.textContent = "Please enter a valid email address so Jannie can reply.";
        if (emailInput) emailInput.focus();
        return;
      }
      if (!task) {
        if (quickFeedback) quickFeedback.textContent = "Please add a short note about the VA support you need.";
        if (taskInput) taskInput.focus();
        return;
      }

      await sendViaFormSubmit({
        form: quickPingForm,
        submitBtn,
        feedbackEl: quickFeedback,
        payload: {
          _subject: `Quick VA Inquiry from ${email}`,
          email,
          message: task,
        },
        mailtoSubject: `Quick VA Inquiry — ${task.slice(0, 60)}`,
        mailtoBody: `From: ${email}\n\n${task}`,
      });
    });
  }

  // Full closing contact form
  const inquiryForm = document.getElementById("inquiry-form");
  const copyBriefBtn = document.getElementById("copy-brief-btn");
  const feedbackEl = document.getElementById("form-feedback");

  function readInquiryFields() {
    const name = document.getElementById("client-name")?.value.trim() || "";
    const email = document.getElementById("client-email")?.value.trim() || "";
    const supportType = document.getElementById("support-type")?.value || "Virtual Assistant Support";
    const message = document.getElementById("client-message")?.value.trim() || "";
    const honey = inquiryForm?.querySelector('input[name="_honey"]')?.value || "";

    return { name, email, supportType, message, honey };
  }

  if (inquiryForm) {
    inquiryForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const { name, email, supportType, message, honey } = readInquiryFields();

      if (honey) return; // Honeypot spam trap

      if (!name || !EMAIL_RE.test(email) || !message) {
        if (feedbackEl) {
          feedbackEl.textContent = "Please enter your name, a valid email address, and project details.";
        }
        return;
      }

      const submitBtn = document.getElementById("inquiry-submit-btn");
      await sendViaFormSubmit({
        form: inquiryForm,
        submitBtn,
        feedbackEl,
        payload: {
          _subject: `VA Portfolio Inquiry (${supportType}) — ${name}`,
          name,
          email,
          support_needed: supportType,
          message,
        },
        mailtoSubject: `VA Inquiry (${supportType}) — from ${name}`,
        mailtoBody: `Hi Jannie,\n\nName: ${name}\nReply-To: ${email}\nSupport Needed: ${supportType}\n\nDetails:\n${message}`,
      });
    });
  }

  if (copyBriefBtn) {
    copyBriefBtn.addEventListener("click", async () => {
      const { name, email, supportType, message } = readInquiryFields();
      if (!name || !message) {
        if (feedbackEl) feedbackEl.textContent = "Please enter your name and project details to copy the brief.";
        return;
      }

      const fullText = [
        `To: ${OWNER_EMAIL}`,
        `Subject: VA Inquiry (${supportType}) — from ${name}`,
        "",
        `Name: ${name}`,
        email ? `Email: ${email}` : "",
        `Support Needed: ${supportType}`,
        "",
        message,
      ]
        .filter((line, idx, arr) => line !== "" || arr[idx - 1] !== "")
        .join("\n");

      try {
        await copyText(fullText);
        if (feedbackEl) feedbackEl.textContent = "Inquiry brief copied—paste it into any email or messaging app.";
        showToast("Inquiry brief copied to clipboard");
      } catch {
        if (feedbackEl) feedbackEl.textContent = "Could not access clipboard automatically.";
      }
    });
  }

  // Video showcase play/pause controls and fallback error reporting
  const showcaseVideos = Array.from(document.querySelectorAll(".video-frame video"));
  document.querySelectorAll(".video-play-btn").forEach((btn) => {
    const videoId = btn.dataset.video;
    const video = videoId ? document.getElementById(videoId) : null;
    const statusEl = videoId ? document.querySelector(`[data-status-for="${videoId}"]`) : null;
    const defaultLabel = btn.textContent;
    if (!video) return;

    btn.addEventListener("click", async () => {
      if (video.paused) {
        showcaseVideos.forEach((other) => {
          if (other !== video && !other.paused) other.pause();
        });
        try {
          await video.play();
          if (statusEl) statusEl.textContent = "";
        } catch {
          if (statusEl) {
            statusEl.textContent = "Inline playback is unsupported in this viewer—click Open MP4 or open in Chrome/Edge.";
          }
        }
      } else {
        video.pause();
      }
    });

    video.addEventListener("play", () => {
      btn.textContent = "Pause";
    });

    video.addEventListener("pause", () => {
      btn.textContent = defaultLabel;
    });

    video.addEventListener("ended", () => {
      btn.textContent = defaultLabel;
    });

    video.addEventListener("error", () => {
      if (statusEl) {
        statusEl.textContent = "Could not decode MP4 inline here—click Open MP4 or preview in Chrome/Edge.";
      }
    });
  });
})();
