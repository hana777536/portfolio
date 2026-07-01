"use strict";

const qs = (selector, scope = document) => scope.querySelector(selector);
const qsa = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const header = qs("[data-header]");
const menu = qs("[data-menu]");
const menuToggle = qs("[data-menu-toggle]");
const backToTop = qs("[data-back-to-top]");
const scrollProgress = qs("[data-scroll-progress]");
const themeToggle = qs("[data-theme-toggle]");
const loader = qs("[data-loader]");
const typingTarget = qs("[data-typing]");
const contactForm = qs("[data-contact-form]");
const formStatus = qs("[data-form-status]");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const closeMenu = () => {
    if (!menu || !menuToggle) return;

    menu.classList.remove("is-open");
    menuToggle.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
    document.body.classList.remove("menu-open");
};

const toggleMenu = () => {
    const isOpen = menu.classList.toggle("is-open");

    menuToggle.classList.toggle("is-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    document.body.classList.toggle("menu-open", isOpen);
};

const updateScrollUi = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    header?.classList.toggle("is-scrolled", scrollTop > 24);
    backToTop?.classList.toggle("is-visible", scrollTop > 560);

    if (scrollProgress) {
        scrollProgress.style.width = `${Math.min(progress, 100)}%`;
    }
};

const setActiveNavLink = () => {
    const sections = qsa("main section[id]");
    const navLinks = qsa(".nav__link");
    let activeId = "home";

    sections.forEach((section) => {
        const sectionTop = section.offsetTop - 140;

        if (window.scrollY >= sectionTop) {
            activeId = section.id;
        }
    });

    navLinks.forEach((link) => {
        const linkId = link.getAttribute("href")?.replace("#", "");
        link.classList.toggle("active", linkId === activeId);
    });
};

const animateNumber = (element, target, options = {}) => {
    const { duration = 1100, suffix = "+", isPercent = false } = options;
    const startTime = performance.now();

    const tick = (now) => {
        const elapsed = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - elapsed, 3);
        const value = Math.round(target * eased);

        element.textContent = `${value}${isPercent ? "%" : suffix}`;

        if (elapsed < 1) {
            requestAnimationFrame(tick);
        }
    };

    requestAnimationFrame(tick);
};

const initRevealAnimations = () => {
    const revealItems = qsa(".reveal");
    const skillCards = qsa(".skill-card");
    const stats = qsa("[data-stat-target]");

    if (!("IntersectionObserver" in window) || prefersReducedMotion) {
        revealItems.forEach((item) => item.classList.add("is-visible"));

        skillCards.forEach((card) => {
            qs(".progress span", card).style.width = `${card.dataset.progress}%`;
            qs(".counter", card).textContent = `${card.dataset.progress}%`;
        });

        stats.forEach((stat) => {
            const suffix = stat.dataset.statSuffix || "+";
            stat.textContent = `${stat.dataset.statTarget}${suffix}`;
        });

        return;
    }

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;

            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.14 });

    revealItems.forEach((item) => revealObserver.observe(item));

    const skillObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;

            const card = entry.target;
            const target = Number(card.dataset.progress) || 0;
            const progressBar = qs(".progress span", card);
            const counter = qs(".counter", card);

            if (progressBar) progressBar.style.width = `${target}%`;
            if (counter) animateNumber(counter, target, { suffix: "%", isPercent: true });

            observer.unobserve(card);
        });
    }, { threshold: 0.45 });

    skillCards.forEach((card) => skillObserver.observe(card));

    const statObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;

            const stat = entry.target;
            const target = Number(stat.dataset.statTarget) || 0;
            const suffix = stat.dataset.statSuffix || "+";

            animateNumber(stat, target, {
                suffix,
                isPercent: suffix === "%",
                duration: 1250
            });

            observer.unobserve(stat);
        });
    }, { threshold: 0.6 });

    stats.forEach((stat) => statObserver.observe(stat));
};

const initTyping = () => {
    if (!typingTarget) return;

    const words = ["Frontend Developer", "UI-Focused Builder", "Responsive Web Designer"];
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    if (prefersReducedMotion) {
        typingTarget.textContent = words[0];
        return;
    }

    const type = () => {
        const currentWord = words[wordIndex];
        const visibleText = currentWord.slice(0, charIndex);

        typingTarget.textContent = visibleText;

        if (!isDeleting && charIndex < currentWord.length) {
            charIndex += 1;
            setTimeout(type, 80);
            return;
        }

        if (!isDeleting && charIndex === currentWord.length) {
            isDeleting = true;
            setTimeout(type, 1300);
            return;
        }

        if (isDeleting && charIndex > 0) {
            charIndex -= 1;
            setTimeout(type, 42);
            return;
        }

        isDeleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        setTimeout(type, 260);
    };

    type();
};

const initTheme = () => {
    const savedTheme = localStorage.getItem("hana-theme");

    if (savedTheme === "light") {
        document.body.classList.add("light-theme");
    }

    themeToggle?.addEventListener("click", () => {
        const isLight = document.body.classList.toggle("light-theme");
        localStorage.setItem("hana-theme", isLight ? "light" : "dark");
    });
};

const createRipple = (event) => {
    const button = event.currentTarget;
    const rect = button.getBoundingClientRect();
    const ripple = document.createElement("span");

    ripple.className = "ripple";
    ripple.style.left = `${event.clientX - rect.left}px`;
    ripple.style.top = `${event.clientY - rect.top}px`;

    button.appendChild(ripple);

    window.setTimeout(() => {
        ripple.remove();
    }, 650);
};

const validateField = (field) => {
    const row = field.closest(".form-row");
    const error = qs(".error-message", row);
    const value = field.value.trim();
    let message = "";

    if (!value) {
        message = "This field is required.";
    } else if (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        message = "Please enter a valid email address.";
    } else if (field.type === "tel" && !/^[+()\d\s-]{7,}$/.test(value)) {
        message = "Please enter a valid phone number.";
    } else if (field.name === "message" && value.length < 10) {
        message = "Please write at least 10 characters.";
    }

    row.classList.toggle("has-error", Boolean(message));
    field.setAttribute("aria-invalid", String(Boolean(message)));
    if (error) error.textContent = message;

    return !message;
};

const initContactForm = () => {
    if (!contactForm) return;

    const fields = qsa("input, textarea", contactForm);

    fields.forEach((field) => {
        field.addEventListener("blur", () => validateField(field));
        field.addEventListener("input", () => {
            if (field.closest(".form-row").classList.contains("has-error")) {
                validateField(field);
            }
        });
    });

    contactForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const isValid = fields.every(validateField);

        if (!isValid) {
            formStatus.textContent = "Please fix the highlighted fields.";
            formStatus.style.color = "var(--danger)";
            return;
        }

        formStatus.textContent = "Thank you. Your message has been prepared successfully.";
        formStatus.style.color = "var(--accent)";
        contactForm.reset();

        window.setTimeout(() => {
            formStatus.textContent = "";
        }, 4500);
    });
};

const initEvents = () => {
    menuToggle?.addEventListener("click", toggleMenu);

    qsa(".nav__link").forEach((link) => {
        link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("scroll", () => {
        updateScrollUi();
        setActiveNavLink();
    }, { passive: true });

    backToTop?.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    qsa("[data-ripple]").forEach((button) => {
        button.addEventListener("click", createRipple);
    });

    qsa("[data-optional-image]").forEach((image) => {
        if (image.complete && image.naturalWidth === 0) {
            image.hidden = true;
        }

        image.addEventListener("error", () => {
            image.hidden = true;
        }, { once: true });
    });
};

window.addEventListener("load", () => {
    loader?.classList.add("is-hidden");
});

document.addEventListener("DOMContentLoaded", () => {
    qs("[data-year]").textContent = new Date().getFullYear();

    initTheme();
    initEvents();
    initTyping();
    initRevealAnimations();
    initContactForm();
    updateScrollUi();
    setActiveNavLink();
});
