// Shared script for every page. Each block checks that its elements exist first.
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// ===== Mobile menu =====
const menuToggle = $("#menuToggle");
const navLinks = $("#navLinks");

if (menuToggle && navLinks) {
  const closeMenu = () => {
    navLinks.classList.remove("open");
    menuToggle.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  };
  menuToggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    menuToggle.classList.toggle("open", open);
    menuToggle.setAttribute("aria-expanded", open);
  });
  $$("a", navLinks).forEach((a) => a.addEventListener("click", closeMenu));
}

// ===== Highlight the current page in the menu =====
const page = location.pathname.split("/").pop() || "index.html";
const pageKey = page.startsWith("blog") ? "blog.html" : page;
$$(".nav-links a:not(.btn)").forEach((a) => {
  if (a.getAttribute("href") === pageKey) a.classList.add("active");
});

// ===== Header shadow + back-to-top =====
const header = $("#header");
const backTop = $("#backTop");
function onScroll() {
  const y = window.scrollY;
  header && header.classList.toggle("scrolled", y > 20);
  backTop && backTop.classList.toggle("show", y > 600);
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ===== Reveal on scroll =====
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  $$(".reveal").forEach((el) => revealObserver.observe(el));

  // ===== Animated counters =====
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = +el.dataset.target;
        const start = performance.now();
        const tick = (now) => {
          const p = Math.min((now - start) / 1600, 1);
          el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        counterObserver.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );
  $$(".counter").forEach((el) => counterObserver.observe(el));
} else {
  $$(".reveal").forEach((el) => el.classList.add("visible"));
  $$(".counter").forEach((el) => (el.textContent = el.dataset.target));
}

// ===== Filter buttons (case studies on home, categories on blog) =====
$$(".filters").forEach((group) => {
  const buttons = $$(".filter", group);
  const items = $$(group.dataset.target || ".work-card");
  buttons.forEach((btn) =>
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const cat = btn.dataset.filter;
      items.forEach((item) => item.classList.toggle("hide", cat !== "all" && item.dataset.cat !== cat));
    })
  );
});

// ===== Testimonial slider =====
const track = $("#testimonialTrack");
const dotsWrap = $("#sliderDots");
if (track && dotsWrap) {
  const slides = track.children.length;
  let index = 0;
  let timer;
  const goTo = (i) => {
    index = (i + slides) % slides;
    track.style.transform = `translateX(-${index * 100}%)`;
    [...dotsWrap.children].forEach((d, n) => d.classList.toggle("active", n === index));
  };
  const restart = () => {
    clearInterval(timer);
    timer = setInterval(() => goTo(index + 1), 5000);
  };
  for (let i = 0; i < slides; i++) {
    const dot = document.createElement("button");
    dot.setAttribute("aria-label", `Show testimonial ${i + 1}`);
    dot.addEventListener("click", () => { goTo(i); restart(); });
    dotsWrap.appendChild(dot);
  }
  goTo(0);
  restart();
}

// ===== Contact form (front-end validation only, nothing is sent yet) =====
const form = $("#contactForm");
const formMsg = $("#formMsg");
if (form && formMsg) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.elements.name; // form.name would return the form's own name attribute
    const email = form.elements.email;
    const nameOk = name.value.trim() !== "";
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());

    name.classList.toggle("invalid", !nameOk);
    email.classList.toggle("invalid", !emailOk);

    if (!nameOk || !emailOk) {
      formMsg.textContent = "Please enter your name and a valid email.";
      formMsg.className = "form-msg err";
      return;
    }
    formMsg.textContent = `Thanks, ${name.value.trim().split(" ")[0]}! We'll be in touch within 24 hours.`;
    formMsg.className = "form-msg ok";
    form.reset();
  });
}

// ===== Newsletter forms =====
$$(".newsletter").forEach((nl) =>
  nl.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("input", nl);
    input.value = "";
    input.placeholder = "Subscribed! ✓";
  })
);

// ===== Footer year =====
$$(".year").forEach((el) => (el.textContent = new Date().getFullYear()));
