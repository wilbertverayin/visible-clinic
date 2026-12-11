import "lenis/dist/lenis.css";
import "./style.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { createWaitlistClient, joinWaitlist, validate } from "./signup.js";

gsap.registerPlugin(ScrollTrigger, SplitText);

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

buildQr($(".qr"));
handleSignup($(".signup"));

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.documentElement.classList.add("is-animated");
  history.scrollRestoration = "manual";
  window.scrollTo(0, 0);
  document.fonts.ready.then(animate);
}

function buildQr(grid) {
  const size = 11;
  let seed = 7;
  for (let i = 0; i < size * size; i++) {
    seed = (seed * 16807) % 2147483647;
    const row = Math.floor(i / size);
    const col = i % size;
    const isFinder = (row < 3 && col < 3) || (row < 3 && col > size - 4) || (row > size - 4 && col < 3);
    const cell = document.createElement("i");
    if (isFinder || seed % 3 !== 0) cell.className = "on";
    grid.append(cell);
  }
}

function handleSignup(form) {
  const status = $(".signup__status", form);
  const button = $("button", form);
  const client = createWaitlistClient();
  const fields = $$("input[name]", form);

  const report = (message, isError) => {
    status.classList.toggle("is-error", isError);
    status.textContent = message;
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (form.elements._gotcha.value) return;

    const { clean, errors } = validate(Object.fromEntries(new FormData(form)));
    fields.forEach((input) => {
      if (errors[input.name]) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
    });
    const firstInvalid = fields.find((input) => errors[input.name]);
    if (firstInvalid) {
      report(errors[firstInvalid.name], true);
      firstInvalid.focus();
      return;
    }
    if (!client) {
      report("Signups are not available right now. Please try again later.", true);
      return;
    }

    button.disabled = true;
    report("Sending...", false);
    try {
      await joinWaitlist(client, clean);
      form.reset();
      report("Thanks. We will be in touch soon.", false);
    } catch {
      report("That did not go through. Please try again.", true);
    } finally {
      button.disabled = false;
    }
  });
}

function animate() {
  const lenis = new Lenis({ anchors: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();

  intro(lenis);
  ambient(lenis);
  hero();
  statement();
  build();
  templates();
  tools();
  how();
  pricing();
  reveals();
  cta();
  pointerEffects();

  ScrollTrigger.sort();
  ScrollTrigger.refresh();
}

function intro(lenis) {
  const chars = new SplitText("[data-split]", { type: "chars" }).chars;

  gsap
    .timeline({ defaults: { ease: "power3.out" }, onComplete: () => lenis.start() })
    .from(chars, { yPercent: 110, autoAlpha: 0, filter: "blur(18px)", stagger: 0.025, duration: 1 })
    .from(".hero [data-fade]", { y: 24, autoAlpha: 0, stagger: 0.1, duration: 0.8 }, "-=0.6")
    .from(".nav", { yPercent: -100, autoAlpha: 0, duration: 0.6 }, "<");
}

function ambient(lenis) {
  gsap.to(".progress", { scaleX: 1, ease: "none", scrollTrigger: { scrub: 0.3 } });

  $$(".blob").forEach((blob, i) => {
    gsap.to(blob, {
      x: gsap.utils.random(-140, 140),
      y: gsap.utils.random(-120, 120),
      scale: gsap.utils.random(0.85, 1.25),
      duration: 9 + i * 3,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true,
    });
  });

  const loop = gsap.to(".marquee__track", { xPercent: -50, ease: "none", duration: 24, repeat: -1 });
  lenis.on("scroll", ({ velocity }) => {
    gsap.to(loop, { timeScale: 1 + Math.min(Math.abs(velocity) / 5, 5), duration: 0.3, overwrite: true });
  });

  ScrollTrigger.create({
    onUpdate: (self) => {
      const hide = self.direction === 1 && self.scroll() > 300;
      gsap.to(".nav", { yPercent: hide ? -120 : 0, duration: 0.4, overwrite: true });
    },
  });
}

function hero() {
  gsap.to(".hero__inner", {
    yPercent: 30,
    scale: 0.92,
    autoAlpha: 0,
    ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });
}

function statement() {
  const words = new SplitText(".statement__text", { type: "words" }).words;
  gsap.fromTo(
    words,
    { opacity: 0.12 },
    {
      opacity: 1,
      stagger: 0.1,
      ease: "none",
      scrollTrigger: { trigger: ".statement", start: "top 75%", end: "bottom 60%", scrub: true },
    },
  );
}

function build() {
  const steps = $$(".build__steps li");
  // Step 1 and its part of the mock start visible, so the pinned section never
  // shows as an empty screen when someone scrolls in fast or lands mid-way.
  gsap.set(steps.slice(1), { autoAlpha: 0, y: 30 });
  gsap.set($$(".build [data-part]").filter((part) => part.dataset.part !== "0"), { autoAlpha: 0, y: 40, scale: 0.92 });
  gsap.set(".build__bar i", { scaleX: 1 / steps.length });

  const timeline = gsap.timeline({
    defaults: { ease: "power2.out" },
    // About half a screen of scrolling per step (was 90%, so 4.5 screens in all).
    scrollTrigger: { trigger: ".build", start: "top top", end: `+=${steps.length * 45}%`, pin: true, scrub: 0.6 },
  });

  steps.forEach((step, i) => {
    if (i > 0) {
      timeline
        .to(step, { autoAlpha: 1, y: 0, duration: 0.4 })
        .to(`.build [data-part="${i}"]`, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5 }, "<0.1")
        .to(".build__bar i", { scaleX: (i + 1) / steps.length, duration: 0.5, ease: "none" }, "<");
    }
    if (i < steps.length - 1) timeline.to(step, { autoAlpha: 0, y: -30, duration: 0.3 }, "+=0.5");
  });
  timeline.to({}, { duration: 0.5 });

  timeline.fromTo(
    ".build__stage",
    { rotationY: -14, rotationX: 6, transformPerspective: 1400 },
    { rotationY: 6, rotationX: 0, duration: timeline.duration(), ease: "none" },
    0,
  );
}

function templates() {
  gsap.from(".tcard", {
    y: 60,
    autoAlpha: 0,
    stagger: 0.1,
    duration: 0.9,
    ease: "power3.out",
    scrollTrigger: { trigger: ".templates__grid", start: "top 80%" },
  });
}

function tools() {
  gsap.from(".tool", {
    y: 80,
    autoAlpha: 0,
    stagger: 0.15,
    duration: 1,
    ease: "power3.out",
    scrollTrigger: { trigger: ".tools__grid", start: "top 80%" },
  });

  gsap
    .timeline({ scrollTrigger: { trigger: ".cert", start: "top 65%" } })
    .from(".cert__line", { scaleX: 0, transformOrigin: "left", stagger: 0.08, duration: 0.5 })
    .from(".qr i", { scale: 0, stagger: { each: 0.006, from: "random" }, duration: 0.3 }, "<0.2")
    .from(".cert__stamp", { scale: 2.4, autoAlpha: 0, duration: 0.5, ease: "back.out(2)" });

  gsap.from(".chat p", {
    y: 20,
    autoAlpha: 0,
    scale: 0.9,
    stagger: 0.55,
    duration: 0.5,
    ease: "back.out(1.6)",
    scrollTrigger: { trigger: ".chat", start: "top 65%" },
  });
}

function how() {
  gsap.from(".how__line i", {
    scaleY: 0,
    ease: "none",
    scrollTrigger: { trigger: ".how__list", start: "top 70%", end: "bottom 60%", scrub: true },
  });
}

function pricing() {
  gsap.from(".plan", {
    y: 100,
    autoAlpha: 0,
    stagger: 0.12,
    duration: 1,
    ease: "power3.out",
    scrollTrigger: { trigger: ".pricing__grid", start: "top 80%" },
  });

  $$("[data-price]").forEach((el) => {
    const amount = { value: 0 };
    gsap.to(amount, {
      value: Number(el.dataset.price),
      duration: 1.6,
      ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 85%" },
      onUpdate: () => (el.textContent = Math.round(amount.value).toLocaleString("en-PH")),
    });
  });
}

function reveals() {
  $$("[data-reveal]").forEach((el) => {
    gsap.from(el, {
      y: 60,
      autoAlpha: 0,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 88%" },
    });
  });
}

function cta() {
  gsap.from(".cta__title", {
    scale: 0.55,
    autoAlpha: 0.15,
    ease: "none",
    scrollTrigger: { trigger: ".cta", start: "top bottom", end: "center center", scrub: true },
  });
}

function pointerEffects() {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  const moveX = gsap.quickTo(".cursor", "x", { duration: 0.6, ease: "power3" });
  const moveY = gsap.quickTo(".cursor", "y", { duration: 0.6, ease: "power3" });
  window.addEventListener("pointermove", (event) => {
    gsap.to(".cursor", { opacity: 1, duration: 0.4 });
    moveX(event.clientX);
    moveY(event.clientY);
  });

  $$("[data-magnetic]").forEach((el) => {
    const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });
    el.addEventListener("pointermove", (event) => {
      const box = el.getBoundingClientRect();
      x((event.clientX - box.left - box.width / 2) * 0.35);
      y((event.clientY - box.top - box.height / 2) * 0.35);
    });
    el.addEventListener("pointerleave", () => {
      x(0);
      y(0);
    });
  });

  $$("[data-tilt]").forEach((card) => {
    gsap.set(card, { transformPerspective: 900 });
    const tiltX = gsap.quickTo(card, "rotationX", { duration: 0.5, ease: "power3" });
    const tiltY = gsap.quickTo(card, "rotationY", { duration: 0.5, ease: "power3" });
    card.addEventListener("pointermove", (event) => {
      const box = card.getBoundingClientRect();
      tiltY(((event.clientX - box.left) / box.width - 0.5) * 12);
      tiltX(((event.clientY - box.top) / box.height - 0.5) * -12);
    });
    card.addEventListener("pointerleave", () => {
      tiltX(0);
      tiltY(0);
    });
  });
}
