// ---------- Animations ----------

document.documentElement.classList.add("js");

// Top bar turns to frosted glass once you scroll past the top.
const topbar = document.getElementById("topbar");
function updateTopbar() { topbar.classList.toggle("scrolled", window.scrollY > 40); }
updateTopbar();
window.addEventListener("scroll", updateTopbar, { passive: true });

// Fade things up as they scroll into view. Items in the same group come in one after another.
document.querySelectorAll(".timeline, .weeks, .hero-text").forEach((group) => {
  group.querySelectorAll(".reveal").forEach((item, i) => item.style.setProperty("--d", `${i * 0.08}s`));
});

const seen = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("in");
    seen.unobserve(entry.target);
  });
}, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
document.querySelectorAll(".reveal").forEach((el) => seen.observe(el));

// Draw the line joining the five steps of the week.
const timeline = document.querySelector(".timeline");
new IntersectionObserver((entries, obs) => {
  if (entries[0].isIntersecting) { timeline.classList.add("drawn"); obs.disconnect(); }
}, { threshold: 0.3 }).observe(timeline);


// ---------- The "have a go first" question at the top of the page ----------

const form = document.getElementById("try");
const answer = document.getElementById("answer");
const feedback = document.getElementById("feedback");
const working = document.getElementById("working");
const showButton = document.getElementById("show");

// Common wrong answers, and the mistake behind each one.
const mistakes = {
  7920: "So close. 7920 counts every order separately, but ham then cheese is the same pizza as cheese then ham. Divide by 4!.",
  44: "44 is 11 × 4. You're choosing 4 toppings from 11, so the choices shrink each time: 11, then 10, then 9, then 8.",
  14641: "14641 is 11⁴, which lets you pick the same topping twice and counts every order separately.",
  24: "24 is 4!, the number of ways to order 4 toppings. That's part of it: you divide by it.",
};

// Hide the working until they've had a go.
working.classList.add("hidden");
working.querySelectorAll(".ink").forEach((line, i) => line.style.setProperty("--i", i));

function showWorking() {
  working.classList.remove("hidden");
  working.classList.add("written");
  showButton.hidden = true;
}

form.addEventListener("submit", (event) => {
  event.preventDefault(); // stop the page reloading
  const typed = answer.value.replace(/[\s,]/g, "");

  if (typed === "") {
    feedback.textContent = "Type a number first, or tap “Show the working”.";
    answer.focus();
    return;
  }

  if (typed === "330") {
    feedback.textContent = "Yep, 330. Now check your working against this.";
  } else {
    feedback.textContent = mistakes[typed] || "Not quite. Here's how to set it out.";
  }
  showWorking();
});

showButton.addEventListener("click", () => {
  feedback.textContent = "Here's how I'd set it out.";
  showWorking();
});


// ---------- Contact form: send without leaving the page ----------

const contact = document.getElementById("contact");
const formStatus = document.getElementById("form-status");

contact.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!contact.reportValidity()) return;

  const button = contact.querySelector("button[type=submit]");
  button.disabled = true;
  button.textContent = "Sending...";
  formStatus.className = "form-status field-wide";
  formStatus.textContent = "";

  try {
    const response = await fetch("https://formsubmit.co/ajax/berkpowerschool@gmail.com", {
      method: "POST",
      headers: { Accept: "application/json" },
      body: new FormData(contact),
    });
    if (!response.ok) throw new Error("Request failed");
    contact.reset();
    formStatus.classList.add("ok");
    formStatus.textContent = "Thanks! I'll be in touch within a day.";
    button.textContent = "Sent";
  } catch {
    formStatus.classList.add("error");
    formStatus.textContent = "That didn't send. Please text me on 0470 290 151 instead.";
    button.disabled = false;
    button.textContent = "Send my details";
  }
});


// ---------- Mid-week chat: play the messages one by one ----------

const thread = document.getElementById("thread");
const steps = [...thread.querySelectorAll("[data-step]")];
const replay = document.getElementById("chat-replay");
let timers = [];

function playChat() {
  timers.forEach(clearTimeout);
  timers = [];
  steps.forEach((s) => s.classList.remove("show"));
  let t = 300;
  steps.forEach((step) => {
    if (step.hasAttribute("data-typing")) {
      // show "..." for a moment, then hide it before the reply lands
      timers.push(setTimeout(() => step.classList.add("show"), t));
      t += 1600;
      timers.push(setTimeout(() => step.classList.remove("show"), t));
      return;
    }
    const delay = step.classList.contains("them") ? 1100 : step.classList.contains("photo") ? 900 : 700;
    timers.push(setTimeout(() => step.classList.add("show"), t));
    t += delay;
  });
}

if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  steps.forEach((s) => { if (!s.hasAttribute("data-typing")) s.classList.add("show"); });
} else {
  new IntersectionObserver((entries, obs) => {
    if (entries[0].isIntersecting) { playChat(); obs.disconnect(); }
  }, { threshold: 0.4 }).observe(thread);
}
replay.addEventListener("click", playChat);
