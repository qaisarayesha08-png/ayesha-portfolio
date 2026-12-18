/**
 * Ayesha — Personal Portfolio Interactions
 * Handles:
 *  - Sticky header styling & scroll progress hairline
 *  - Mobile navigation toggle & close on link click / Escape / outside click
 *  - Active navigation link highlighting (scroll spy)
 *  - Smooth scroll-reveal animations (respecting prefers-reduced-motion)
 *  - Subtle cursor-tracking light sheen on interactive cards
 *  - Interactive project slider (prev/next arrows, dots, keyboard, touch swipe)
 *  - One-click copy for placeholder email
 *  - Contact form validation & pre-filled mailto draft
 *  - Automatic footer copyright year
 */

document.addEventListener("DOMContentLoaded", () => {
  const header = document.getElementById("site-header");
  const scrollProgress = document.getElementById("scroll-progress");
  const navToggle = document.getElementById("nav-toggle");
  const siteNav = document.getElementById("site-nav");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const yearEl = document.getElementById("current-year");

  /* -------------------- Copyright Year -------------------- */
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* -------------------- Sticky Header & Scroll Progress -------------------- */
  const handleScrollUI = () => {
    const scrollTop = window.scrollY;
    if (header) {
      header.classList.toggle("is-scrolled", scrollTop > 24);
    }
    if (scrollProgress) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      scrollProgress.style.width = `${pct.toFixed(2)}%`;
    }
  };
  handleScrollUI();
  window.addEventListener("scroll", handleScrollUI, { passive: true });
  window.addEventListener("resize", handleScrollUI, { passive: true });

  /* -------------------- Mobile Menu Toggle -------------------- */
  const closeMobileMenu = () => {
    if (!navToggle || !siteNav) return;
    navToggle.setAttribute("aria-expanded", "false");
    siteNav.classList.remove("is-open");
  };

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", () => {
      const isExpanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!isExpanded));
      siteNav.classList.toggle("is-open", !isExpanded);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", closeMobileMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && siteNav.classList.contains("is-open")) {
        closeMobileMenu();
        navToggle.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (
        siteNav.classList.contains("is-open") &&
        !siteNav.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        closeMobileMenu();
      }
    });
  }

  /* -------------------- Scroll Spy Active Link -------------------- */
  if (sections.length && navLinks.length && "IntersectionObserver" in window) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            const isMatch = link.getAttribute("href") === `#${id}`;
            link.classList.toggle("is-active", isMatch);
          });
        });
      },
      {
        rootMargin: "-40% 0px -50% 0px",
        threshold: 0,
      }
    );

    sections.forEach((section) => spyObserver.observe(section));
  }

  /* -------------------- Scroll Reveal Animations -------------------- */
  const revealElements = Array.from(document.querySelectorAll(".reveal"));
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  } else {
    document.querySelectorAll("#home .reveal").forEach((el) => el.classList.add("is-visible"));

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    revealElements.forEach((el) => {
      if (!el.classList.contains("is-visible")) {
        revealObserver.observe(el);
      }
    });
  }

  /* -------------------- Subtle Interactive Card Sheen -------------------- */
  if (!prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
    const interactiveCards = document.querySelectorAll(".interactive-card");
    interactiveCards.forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty("--mouse-x", `${x.toFixed(1)}%`);
        card.style.setProperty("--mouse-y", `${y.toFixed(1)}%`);
      });
    });
  }

  /* -------------------- Interactive Project Slider -------------------- */
  const sliderEl = document.getElementById("project-slider");
  const sliderTrack = document.getElementById("slider-track");
  const slides = sliderTrack ? Array.from(sliderTrack.querySelectorAll(".project-slide")) : [];
  const prevBtn = document.getElementById("slider-prev");
  const nextBtn = document.getElementById("slider-next");
  const dots = Array.from(document.querySelectorAll(".slider-dot"));
  const counterEl = document.getElementById("slider-counter");

  if (sliderEl && sliderTrack && slides.length > 0) {
    let currentSlide = 0;
    const totalSlides = slides.length;

    const formatNumber = (num) => String(num).padStart(2, "0");

    const updateSlider = (index) => {
      currentSlide = (index + totalSlides) % totalSlides;
      sliderTrack.style.transform = `translate3d(-${currentSlide * 100}%, 0, 0)`;

      if (counterEl) {
        counterEl.textContent = `${formatNumber(currentSlide + 1)} / ${formatNumber(totalSlides)}`;
      }

      dots.forEach((dot, dotIndex) => {
        const isActive = dotIndex === currentSlide;
        dot.classList.toggle("is-active", isActive);
        dot.setAttribute("aria-selected", String(isActive));
      });

      slides.forEach((slide, slideIndex) => {
        slide.setAttribute("aria-hidden", String(slideIndex !== currentSlide));
      });
    };

    if (prevBtn) {
      prevBtn.addEventListener("click", () => updateSlider(currentSlide - 1));
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => updateSlider(currentSlide + 1));
    }

    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const targetIndex = Number(dot.dataset.slide);
        if (!Number.isNaN(targetIndex)) {
          updateSlider(targetIndex);
        }
      });
    });

    sliderEl.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        updateSlider(currentSlide - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        updateSlider(currentSlide + 1);
      }
    });

    // Touch swipe support for mobile & tablet
    let touchStartX = 0;
    let touchEndX = 0;

    sliderEl.addEventListener(
      "touchstart",
      (event) => {
        touchStartX = event.changedTouches[0].screenX;
      },
      { passive: true }
    );

    sliderEl.addEventListener(
      "touchend",
      (event) => {
        touchEndX = event.changedTouches[0].screenX;
        const deltaX = touchEndX - touchStartX;
        if (Math.abs(deltaX) > 48) {
          if (deltaX < 0) {
            updateSlider(currentSlide + 1);
          } else {
            updateSlider(currentSlide - 1);
          }
        }
      },
      { passive: true }
    );

    updateSlider(0);
  }

  /* -------------------- Copy Placeholder Email -------------------- */
  const copyBtn = document.getElementById("copy-email-btn");
  const copyFeedback = document.getElementById("copy-feedback");

  if (copyBtn && copyFeedback) {
    let feedbackTimer = null;

    copyBtn.addEventListener("click", async () => {
      const emailAddress = copyBtn.dataset.email || "";
      if (!emailAddress) return;

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(emailAddress);
        } else {
          const tempInput = document.createElement("textarea");
          tempInput.value = emailAddress;
          tempInput.setAttribute("readonly", "");
          tempInput.style.position = "absolute";
          tempInput.style.left = "-9999px";
          document.body.appendChild(tempInput);
          tempInput.select();
          document.execCommand("copy");
          document.body.removeChild(tempInput);
        }

        copyBtn.textContent = "Copied";
        copyFeedback.textContent = "Placeholder email copied to clipboard.";
      } catch {
        copyFeedback.textContent = "Could not copy automatically. Please copy the address manually.";
      }

      window.clearTimeout(feedbackTimer);
      feedbackTimer = window.setTimeout(() => {
        copyBtn.textContent = "Copy";
        copyFeedback.textContent = "";
      }, 3000);
    });
  }

  /* -------------------- Contact Form Validation -------------------- */
  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");
  const recipientEmail =
    (copyBtn && copyBtn.dataset.email) || "ayesha.email@example.com";

  if (contactForm && formStatus) {
    const fields = {
      name: {
        input: document.getElementById("name"),
        error: document.getElementById("name-error"),
        validate: (value) => (value.trim().length >= 2 ? "" : "Please enter your name (at least 2 characters)."),
      },
      email: {
        input: document.getElementById("email"),
        error: document.getElementById("email-error"),
        validate: (value) =>
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? "" : "Please enter a valid email address.",
      },
      subject: {
        input: document.getElementById("subject"),
        error: document.getElementById("subject-error"),
        validate: (value) => (value.trim().length >= 3 ? "" : "Please add a short subject."),
      },
      message: {
        input: document.getElementById("message"),
        error: document.getElementById("message-error"),
        validate: (value) =>
          value.trim().length >= 10 ? "" : "Please write a message of at least 10 characters.",
      },
    };

    const validateField = (key) => {
      const field = fields[key];
      if (!field || !field.input || !field.error) return true;
      const errorMessage = field.validate(field.input.value);
      field.error.textContent = errorMessage;
      field.input.classList.toggle("has-error", Boolean(errorMessage));
      return !errorMessage;
    };

    Object.keys(fields).forEach((key) => {
      const input = fields[key].input;
      if (!input) return;
      input.addEventListener("blur", () => validateField(key));
      input.addEventListener("input", () => {
        if (input.classList.contains("has-error")) {
          validateField(key);
        }
      });
    });

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      formStatus.hidden = true;

      const results = Object.keys(fields).map((key) => validateField(key));
      const allValid = results.every(Boolean);

      if (!allValid) {
        const firstInvalid = Object.values(fields).find(
          (field) => field.input && field.input.classList.contains("has-error")
        );
        if (firstInvalid && firstInvalid.input) {
          firstInvalid.input.focus();
        }
        return;
      }

      const nameVal = fields.name.input.value.trim();
      const emailVal = fields.email.input.value.trim();
      const subjectVal = fields.subject.input.value.trim();
      const messageVal = fields.message.input.value.trim();

      const emailBody = `Hello Ayesha,\n\n${messageVal}\n\nBest regards,\n${nameVal}\n${emailVal}`;
      const mailtoUrl = `mailto:${encodeURIComponent(recipientEmail)}?subject=${encodeURIComponent(
        subjectVal
      )}&body=${encodeURIComponent(emailBody)}`;

      formStatus.textContent =
        "Thank you! Your message is ready—opening your default email app with a pre-filled draft.";
      formStatus.hidden = false;

      window.location.href = mailtoUrl;
      contactForm.reset();
    });
  }
});
