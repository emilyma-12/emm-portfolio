/**
 * emm-portfolio — Shared Vanilla JavaScript (ES6+)
 * Zero external libraries or frameworks.
 * Modules:
 *   1. Navbar mobile drawer toggle + active page highlight
 *   2. Home portfolio category filter (All / MV / Drama / Editorial)
 *   3. Home portfolio lightbox modal (click, backdrop, ESC, focus return)
 *   4. Scroll reveal via IntersectionObserver (respects reduced motion)
 *   5. Contact page 7-field form validation, mailto: builder & clipboard copy
 */

(() => {
  "use strict";

  // Enable progressive enhancement reveal class as soon as JS executes
  document.documentElement.classList.add("js-enabled");

  // TODO: 上線前請替換為正式接案 Gmail 地址
  const CONTACT_EMAIL = "emm.styling.placeholder@gmail.com";

  /**
   * Utility: Copy plain text to clipboard with fallback
   */
  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    document.body.removeChild(helper);
    return ok;
  }

  /**
   * Module 1: Shared Navbar Mobile Drawer & Active Link Highlight
   */
  function initNavbar() {
    const toggleBtn = document.querySelector(".nav-toggle");
    const nav = document.getElementById("primary-nav");
    if (!nav) return;

    // Auto-highlight active link by current filename
    const pathSegments = window.location.pathname.split("/");
    const currentFile = pathSegments[pathSegments.length - 1] || "index.html";
    const navLinks = nav.querySelectorAll(".nav-link");

    navLinks.forEach((link) => {
      const href = link.getAttribute("href") || "";
      const targetFile = href.replace(/^\.\//, "");
      if (targetFile === currentFile) {
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
      } else {
        link.classList.remove("active");
        link.removeAttribute("aria-current");
      }
    });

    if (!toggleBtn) return;

    const setMenuState = (open) => {
      nav.classList.toggle("is-open", open);
      toggleBtn.classList.toggle("is-open", open);
      toggleBtn.setAttribute("aria-expanded", String(open));
      toggleBtn.setAttribute("aria-label", open ? "關閉導覽選單" : "開啟導覽選單");
      document.body.classList.toggle("nav-locked", open);
    };

    toggleBtn.addEventListener("click", () => {
      const isOpen = nav.classList.contains("is-open");
      setMenuState(!isOpen);
    });

    // Close drawer when clicking any link inside nav
    nav.querySelectorAll("a").forEach((anchor) => {
      anchor.addEventListener("click", () => {
        if (nav.classList.contains("is-open")) {
          setMenuState(false);
        }
      });
    });

    // Close drawer on Escape
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setMenuState(false);
        toggleBtn.focus();
      }
    });

    // Reset drawer state when expanding viewport to tablet/desktop
    const desktopMq = window.matchMedia("(min-width: 768px)");
    const handleResize = (event) => {
      if (event.matches && nav.classList.contains("is-open")) {
        setMenuState(false);
      }
    };
    if (typeof desktopMq.addEventListener === "function") {
      desktopMq.addEventListener("change", handleResize);
    }
  }

  /**
   * Module 2: Home Portfolio Category Filtering
   */
  function initPortfolioFilter() {
    const filterButtons = document.querySelectorAll(".filter-btn[data-filter]");
    const cards = document.querySelectorAll(".work-card[data-category]");
    const statusEl = document.getElementById("portfolio-filter-status");
    if (!filterButtons.length || !cards.length) return;

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter");
        let visibleCount = 0;

        filterButtons.forEach((b) => {
          const isCurrent = b === btn;
          b.classList.toggle("active", isCurrent);
          b.setAttribute("aria-pressed", String(isCurrent));
        });

        cards.forEach((card) => {
          const category = card.getAttribute("data-category");
          const shouldShow = filter === "all" || category === filter;
          card.hidden = !shouldShow;
          if (shouldShow) visibleCount += 1;
        });

        if (statusEl) {
          statusEl.textContent = `目前顯示 ${visibleCount} 件作品`;
        }
      });
    });
  }

  /**
   * Module 3: Home Portfolio Lightbox Modal
   */
  function initWorkModal() {
    const modal = document.getElementById("work-modal");
    const cards = document.querySelectorAll(".work-card");
    if (!modal || !cards.length) return;

    const closeBtn = document.getElementById("modal-close");
    const modalMedia = document.getElementById("modal-media");
    const modalImg = document.getElementById("modal-img");
    const modalSlotCross = document.getElementById("modal-slot-cross");
    const modalSlotLabel = document.getElementById("modal-slot-label");
    const modalCategory = document.getElementById("modal-category");
    const modalTitle = document.getElementById("modal-title");
    const modalRole = document.getElementById("modal-role");
    const modalDesc = document.getElementById("modal-desc");

    let lastFocusedTrigger = null;

    const openModal = (card) => {
      lastFocusedTrigger = card;
      const cardImg = card.querySelector("img");
      if (cardImg && modalImg && modalMedia) {
        modalImg.src = cardImg.getAttribute("src") || "";
        modalImg.alt = cardImg.getAttribute("alt") || "";
        modalImg.hidden = false;
        modalMedia.classList.add("has-photo");
        if (modalSlotCross) modalSlotCross.hidden = true;
        if (modalSlotLabel) modalSlotLabel.hidden = true;
      } else {
        if (modalImg) {
          modalImg.removeAttribute("src");
          modalImg.alt = "";
          modalImg.hidden = true;
        }
        if (modalMedia) modalMedia.classList.remove("has-photo");
        if (modalSlotCross) modalSlotCross.hidden = false;
        if (modalSlotLabel) {
          modalSlotLabel.textContent = `4:5 // ${card.dataset.title || "IMAGE SLOT"}`;
          modalSlotLabel.hidden = false;
        }
      }
      if (modalCategory) {
        modalCategory.textContent = card.dataset.categoryLabel || "";
      }
      if (modalTitle) {
        modalTitle.textContent = card.dataset.title || "";
      }
      if (modalRole) {
        modalRole.textContent = card.dataset.role || "";
      }
      if (modalDesc) {
        modalDesc.textContent = card.dataset.desc || "";
      }

      modal.hidden = false;
      document.body.classList.add("modal-locked");
      if (closeBtn) closeBtn.focus();
    };

    const closeModal = () => {
      if (modal.hidden) return;
      modal.hidden = true;
      document.body.classList.remove("modal-locked");
      if (lastFocusedTrigger) {
        lastFocusedTrigger.focus();
        lastFocusedTrigger = null;
      }
    };

    cards.forEach((card) => {
      card.addEventListener("click", () => openModal(card));
      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openModal(card);
        }
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", closeModal);
    }

    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        closeModal();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !modal.hidden) {
        closeModal();
      }
    });
  }

  /**
   * Module 4: Scroll Reveal Animation
   */
  function initScrollReveal() {
    const revealEls = document.querySelectorAll(".reveal");
    if (!revealEls.length) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  /**
   * Module 5: Contact Page Validation, Gmail mailto Builder & Copy Helpers
   */
  function initContactPage() {
    // 5a. Direct Email Copy Button
    const copyEmailBtn = document.getElementById("copy-email-btn");
    const copyEmailStatus = document.getElementById("copy-email-status");
    const displayEmailEl = document.getElementById("display-email");

    if (displayEmailEl) {
      displayEmailEl.textContent = CONTACT_EMAIL;
    }

    if (copyEmailBtn) {
      copyEmailBtn.addEventListener("click", async () => {
        const copied = await copyToClipboard(CONTACT_EMAIL);
        if (copyEmailStatus) {
          copyEmailStatus.textContent = copied
            ? "已複製 Gmail 地址，可直接貼上寄信。"
            : "複製失敗，請手動選取 Email 複製。";
          window.setTimeout(() => {
            copyEmailStatus.textContent = "";
          }, 3000);
        }
      });
    }

    // 5b. 7-Field Static Inquiry Form
    const form = document.getElementById("inquiry-form");
    if (!form) return;

    const feedbackBox = document.getElementById("form-feedback");
    const fallbackMailtoLink = document.getElementById("fallback-mailto-link");
    const copyInquiryBtn = document.getElementById("copy-inquiry-btn");
    const copyInquiryStatus = document.getElementById("copy-inquiry-status");

    const fields = {
      name: document.getElementById("client-name"),
      org: document.getElementById("client-org"),
      email: document.getElementById("client-email"),
      type: document.getElementById("project-type"),
      dates: document.getElementById("shoot-dates"),
      budget: document.getElementById("budget-range"),
      brief: document.getElementById("project-brief"),
    };

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    let lastAssembledPlainText = "";

    const setFieldError = (inputEl, message) => {
      if (!inputEl) return;
      const errEl = document.getElementById(`err-${inputEl.id}`);
      if (message) {
        inputEl.setAttribute("aria-invalid", "true");
        if (errEl) errEl.textContent = message;
      } else {
        inputEl.removeAttribute("aria-invalid");
        if (errEl) errEl.textContent = "";
      }
    };

    // Clear inline error while typing/selecting
    Object.values(fields).forEach((el) => {
      if (!el) return;
      const evt = el.tagName === "SELECT" ? "change" : "input";
      el.addEventListener(evt, () => setFieldError(el, ""));
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const values = {
        name: (fields.name?.value || "").trim(),
        org: (fields.org?.value || "").trim() || "未填寫",
        email: (fields.email?.value || "").trim(),
        type: (fields.type?.value || "").trim(),
        dates: (fields.dates?.value || "").trim(),
        budget: (fields.budget?.value || "").trim() || "待討論",
        brief: (fields.brief?.value || "").trim(),
      };

      let firstInvalid = null;

      if (!values.name) {
        setFieldError(fields.name, "請填寫聯絡人姓名／職稱。");
        firstInvalid = firstInvalid || fields.name;
      } else {
        setFieldError(fields.name, "");
      }

      if (!values.email) {
        setFieldError(fields.email, "請填寫聯絡 Email。");
        firstInvalid = firstInvalid || fields.email;
      } else if (!emailRegex.test(values.email)) {
        setFieldError(fields.email, "Email 格式不正確，請重新確認。");
        firstInvalid = firstInvalid || fields.email;
      } else {
        setFieldError(fields.email, "");
      }

      if (!values.type) {
        setFieldError(fields.type, "請選擇案件類型。");
        firstInvalid = firstInvalid || fields.type;
      } else {
        setFieldError(fields.type, "");
      }

      if (!values.dates) {
        setFieldError(fields.dates, "請填寫預計拍攝日期與天數。");
        firstInvalid = firstInvalid || fields.dates;
      } else {
        setFieldError(fields.dates, "");
      }

      if (!values.brief) {
        setFieldError(fields.brief, "請簡述案件需求、預計人數／套數或造型方向。");
        firstInvalid = firstInvalid || fields.brief;
      } else {
        setFieldError(fields.brief, "");
      }

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const subject = `[emm-portfolio 商業詢價] ${values.type} - ${values.name}`;
      const bodyLines = [
        "您好，以下為透過 emm-portfolio 官網送出的商業造型詢價資訊：",
        "",
        `【聯絡人姓名／職稱】${values.name}`,
        `【製作公司／劇組或品牌】${values.org}`,
        `【聯絡 Email】${values.email}`,
        `【案件類型】${values.type}`,
        `【預計拍攝日期與天數】${values.dates}`,
        `【預計預算區間】${values.budget}`,
        "",
        "【案件簡介與造型需求說明】",
        values.brief,
        "",
        "（期待於 2～3 個工作天內收到您的回覆，謝謝！）",
      ];
      const bodyText = bodyLines.join("\n");
      lastAssembledPlainText = `收件人：${CONTACT_EMAIL}\n主旨：${subject}\n\n${bodyText}`;

      const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(bodyText)}`;

      if (fallbackMailtoLink) {
        fallbackMailtoLink.setAttribute("href", mailtoHref);
      }
      if (feedbackBox) {
        feedbackBox.hidden = false;
      }

      // Open user's mail client / Gmail compose draft
      window.location.href = mailtoHref;
    });

    if (copyInquiryBtn) {
      copyInquiryBtn.addEventListener("click", async () => {
        if (!lastAssembledPlainText) return;
        const copied = await copyToClipboard(lastAssembledPlainText);
        if (copyInquiryStatus) {
          copyInquiryStatus.textContent = copied
            ? "已複製完整詢價內容！"
            : "複製失敗，請重試。";
          window.setTimeout(() => {
            copyInquiryStatus.textContent = "";
          }, 3000);
        }
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initNavbar();
    initPortfolioFilter();
    initWorkModal();
    initScrollReveal();
    initContactPage();
  });
})();
