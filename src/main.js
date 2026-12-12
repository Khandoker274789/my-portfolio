import "./style.css";
import { profile, passions, skills, hobbies, themes } from "./data.js";
import { startTyping } from "./typing.js";
import { startParticles } from "./particles.js";

/* ------------------------------------------------------------
   1. BUILD THE PAGE FROM data.js
   Each function returns a piece of HTML as text.
------------------------------------------------------------ */

function navHTML() {
  const links = ["about", "passions", "skills", "hobbies", "contact"];
  return `
    <nav class="nav container">
      <a href="#top" class="brand">${profile.name}<span class="dot">.</span></a>
      <ul class="nav-links">
        ${links.map((l) => `<li><a href="#${l}" data-link="${l}">${l}</a></li>`).join("")}
      </ul>
      <div class="swatches" role="group" aria-label="Choose a theme">
        ${themes
          .map(
            (t) =>
              `<button class="swatch" data-set-theme="${t.id}" data-swatch="${t.id}"
                 aria-label="${t.label} theme" title="${t.label}"></button>`
          )
          .join("")}
      </div>
    </nav>`;
}

function heroHTML() {
  return `
    <section class="hero container" id="top">
      <p class="hero-hello">Hello, I'm</p>
      <h1 class="hero-name">${profile.name}</h1>
      <p class="hero-role">${profile.role}</p>
      <p class="hero-typing"><span id="typing"></span><span class="cursor"></span></p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="#contact">Contact me</a>
        <a class="btn btn-ghost" href="#skills">See my skills</a>
      </div>
    </section>`;
}

function aboutHTML() {
  return `
    <section class="section container" id="about">
      <h2>About me</h2>
      <p class="lead">${profile.about}</p>
    </section>`;
}

function passionsHTML() {
  return `
    <section class="section container" id="passions">
      <h2>My passions</h2>
      <p class="section-sub">The things that keep me curious every day.</p>
      <div class="grid grid-3">
        ${passions
          .map(
            (p) => `
          <article class="card tilt">
            <div class="icon">${p.icon}</div>
            <h3>${p.title}</h3>
            <p>${p.text}</p>
          </article>`
          )
          .join("")}
      </div>
    </section>`;
}

function skillsHTML() {
  const categories = ["All", ...new Set(skills.map((s) => s.category))];
  return `
    <section class="section container" id="skills">
      <h2>My skills</h2>
      <p class="section-sub">Pick a category to filter the list.</p>
      <div class="filters" role="group" aria-label="Filter skills">
        ${categories
          .map(
            (c, i) =>
              `<button class="chip ${i === 0 ? "active" : ""}" data-filter="${c}">${c}</button>`
          )
          .join("")}
      </div>
      <div class="grid grid-2" id="skill-list"></div>
    </section>`;
}

function skillItemHTML(skill) {
  // width starts at 0%; JavaScript animates it to the real level later
  return `
    <div class="skill">
      <div class="skill-head">
        <span>${skill.name}</span>
        <span class="skill-num" data-target="${skill.level}">0%</span>
      </div>
      <div class="track"><div class="fill" data-level="${skill.level}"></div></div>
    </div>`;
}

function hobbiesHTML() {
  return `
    <section class="section container" id="hobbies">
      <h2>My hobbies</h2>
      <p class="section-sub">What I do when the laptop is closed.</p>
      <div class="grid grid-3">
        ${hobbies
          .map(
            (h) => `
          <article class="card tilt">
            <div class="icon">${h.icon}</div>
            <h3>${h.name}</h3>
            <p>${h.text}</p>
          </article>`
          )
          .join("")}
      </div>
    </section>`;
}

function contactHTML() {
  return `
    <section class="section container" id="contact">
      <h2>Contact me</h2>
      <p class="section-sub">Tap a card to copy it, or send me a message.</p>
      <div class="contact-grid">
        <div class="contact-list">
          <button class="contact-card" data-copy="${profile.email}">
            <span class="icon">✉️</span>
            <span><small>Email</small><strong>${profile.email}</strong></span>
          </button>
          <button class="contact-card" data-copy="${profile.phone}">
            <span class="icon">📞</span>
            <span><small>Phone</small><strong>${profile.phone}</strong></span>
          </button>
          <div class="contact-card static">
            <span class="icon">📍</span>
            <span><small>Location</small><strong>${profile.location}</strong></span>
          </div>
          <div class="socials">
            ${profile.socials
              .map((s) => `<a class="chip" href="${s.url}" target="_blank" rel="noopener">${s.label}</a>`)
              .join("")}
          </div>
        </div>

        <form class="card form" id="contact-form">
          <label>Your name
            <input type="text" name="name" required maxlength="80" placeholder="Your name" />
          </label>
          <label>Your email
            <input type="email" name="email" required maxlength="120" placeholder="you@example.com" />
          </label>
          <label>Message
            <textarea name="message" rows="5" required maxlength="2000" placeholder="Write your message..."></textarea>
          </label>
          <!-- Hidden trap for spam bots. Real visitors never see it. -->
          <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true" />
          <button class="btn btn-primary" type="submit">Send message</button>
        </form>
      </div>
    </section>`;
}

/* ------------------------------------------------------------
   2. PUT THE HTML INTO THE PAGE
------------------------------------------------------------ */
document.getElementById("nav").innerHTML = navHTML();
document.getElementById("app").innerHTML =
  heroHTML() + aboutHTML() + passionsHTML() + skillsHTML() + hobbiesHTML() + contactHTML();
document.getElementById("footer").innerHTML =
  `<div class="container footer-inner">© ${new Date().getFullYear()} ${profile.name}. Built with Vite.</div>`;

/* ------------------------------------------------------------
   3. THEMES (saved in the browser so they are remembered)
------------------------------------------------------------ */
function setTheme(id) {
  document.documentElement.setAttribute("data-theme", id);
  try { localStorage.setItem("theme", id); } catch (e) {}
  document.querySelectorAll("[data-set-theme]").forEach((b) => {
    b.classList.toggle("active", b.dataset.setTheme === id);
  });
  window.dispatchEvent(new Event("themechange")); // tells particles.js to update colours
}

document.querySelectorAll("[data-set-theme]").forEach((btn) => {
  btn.addEventListener("click", () => setTheme(btn.dataset.setTheme));
});
setTheme(document.documentElement.getAttribute("data-theme"));

/* ------------------------------------------------------------
   4. SKILLS: filter buttons + animated bars
------------------------------------------------------------ */
const skillList = document.getElementById("skill-list");

function showSkills(category) {
  const visible = category === "All" ? skills : skills.filter((s) => s.category === category);
  skillList.innerHTML = visible.map(skillItemHTML).join("");
  // wait one frame so the browser can animate from 0% to the real value
  requestAnimationFrame(() => requestAnimationFrame(animateSkills));
}

function animateSkills() {
  skillList.querySelectorAll(".fill").forEach((bar) => {
    bar.style.width = bar.dataset.level + "%";
  });
  skillList.querySelectorAll(".skill-num").forEach((num) => {
    const target = Number(num.dataset.target);
    const start = performance.now();
    const duration = 1200;
    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      num.textContent = Math.round(target * progress) + "%";
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
}

document.querySelectorAll("[data-filter]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-filter]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    showSkills(btn.dataset.filter);
  });
});

// Show the skills for the first time ONLY when the section scrolls into view
showSkills("All");
const skillBars = skillList.querySelectorAll(".fill");
skillBars.forEach((b) => (b.style.width = "0%"));
skillList.querySelectorAll(".skill-num").forEach((n) => (n.textContent = "0%"));
let skillsShown = false;
new IntersectionObserver((entries, observer) => {
  if (entries[0].isIntersecting && !skillsShown) {
    skillsShown = true;
    animateSkills();
    observer.disconnect();
  }
}, { threshold: 0.3 }).observe(document.getElementById("skills"));

/* ------------------------------------------------------------
   5. COPY TO CLIPBOARD + TOAST MESSAGE
------------------------------------------------------------ */
const toast = document.getElementById("toast");
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
}

document.querySelectorAll("[data-copy]").forEach((card) => {
  card.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(card.dataset.copy);
      showToast("Copied: " + card.dataset.copy);
    } catch (e) {
      showToast("Could not copy. Please copy it manually.");
    }
  });
});

/* ------------------------------------------------------------
   6. CONTACT FORM -> sends to our bot server (server/index.js)
------------------------------------------------------------ */
const form = document.getElementById("contact-form");
const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (import.meta.env.PROD && !apiBaseUrl) {
    showToast("Contact service is not configured yet.");
    return;
  }

  const button = form.querySelector("button[type=submit]");
  const data = Object.fromEntries(new FormData(form)); // {name, email, message, website}

  button.disabled = true;
  button.textContent = "Sending...";

  try {
    const response = await fetch(`${apiBaseUrl}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await response.json();

    if (result.ok) {
      form.reset();
      showToast("Message sent! Check your email 📬");
    } else {
      showToast(result.error || "Something went wrong.");
    }
  } catch (error) {
    showToast("Server not reachable. Please try again.");
  }

  button.disabled = false;
  button.textContent = "Send message";
});

/* ------------------------------------------------------------
   7. 3D TILT ON CARDS (follows the mouse)
------------------------------------------------------------ */
document.querySelectorAll(".tilt").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const box = card.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - 0.5; // -0.5 ... 0.5
    const y = (e.clientY - box.top) / box.height - 0.5;
    card.style.transform = `perspective(700px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-4px)`;
  });
  card.addEventListener("mouseleave", () => (card.style.transform = ""));
});

/* ------------------------------------------------------------
   8. SCROLL PROGRESS BAR + ACTIVE MENU LINK
------------------------------------------------------------ */
const progress = document.getElementById("progress");
window.addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = (window.scrollY / max) * 100 + "%";
});

const links = document.querySelectorAll("[data-link]");
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        links.forEach((l) => l.classList.toggle("active", l.dataset.link === entry.target.id));
      }
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
document.querySelectorAll("main section[id]").forEach((s) => sectionObserver.observe(s));

/* ------------------------------------------------------------
   9. START THE EFFECTS
------------------------------------------------------------ */
startTyping(document.getElementById("typing"), profile.phrases);
startParticles();
