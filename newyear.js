const $ = (id) => document.getElementById(id);
const random = (list) => list[Math.floor(Math.random() * list.length)];
const colours = ["#ff4fa3", "#4fb8ff", "#ffd44d", "#ff8a3d", "#b367ff"];
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Clock and countdown ---------- */
const newYear = new Date(2027, 0, 1);

function updateTime() {
  const now = new Date();
  $("clock").textContent = now.toLocaleTimeString();

  // Before 2027: count down to it. After: count down the rest of the year.
  const before = now < newYear;
  const target = before ? newYear : new Date(2028, 0, 1);
  $("countTitle").textContent = before
    ? "Counting down to 2027"
    : now.getFullYear() === 2027
      ? "🎉 2027 is here! Time left to make it amazing:"
      : "🎉 Celebrating the memories of 2027";

  const left = Math.max(0, Math.floor((target - now) / 1000));
  $("days").textContent = Math.floor(left / 86400);
  $("hours").textContent = Math.floor(left / 3600) % 24;
  $("mins").textContent = Math.floor(left / 60) % 60;
  $("secs").textContent = left % 60;
}
updateTime();
setInterval(updateTime, 1000);

/* ---------- Floating sparkles ---------- */
for (let i = 0; i < 35; i++) {
  const star = document.createElement("span");
  star.textContent = random(["✦", "★", "✧", "•"]);
  star.style.left = Math.random() * 97 + "%";
  star.style.top = Math.random() * 97 + "%";
  star.style.color = random(colours);
  star.style.animationDelay = Math.random() * 3 + "s";
  $("sparkles").appendChild(star);
}

/* ---------- Fireworks and confetti ---------- */
const fireCanvas = $("fireworks");
const confettiCanvas = $("confetti");
const fireCtx = fireCanvas.getContext("2d");
const confettiCtx = confettiCanvas.getContext("2d");
let sparks = [];
let confetti = [];

function resize() {
  fireCanvas.width = fireCanvas.offsetWidth;
  fireCanvas.height = fireCanvas.offsetHeight;
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resize);
resize();

function explode(x, y) {
  const color = random(colours);
  for (let i = 0; i < 50; i++) {
    const angle = (Math.PI * 2 * i) / 50;
    const speed = 1 + Math.random() * 3;
    sparks.push({ x, y, color, life: 1, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed });
  }
}

function launchConfetti() {
  for (let i = 0; i < 180; i++) {
    confetti.push({
      x: Math.random() * confettiCanvas.width,
      y: -Math.random() * confettiCanvas.height * 0.6,
      vx: Math.random() * 3 - 1.5,
      vy: 3 + Math.random() * 4,
      size: 6 + Math.random() * 7,
      angle: Math.random() * 6,
      color: random(colours)
    });
  }
}

function animate() {
  fireCtx.clearRect(0, 0, fireCanvas.width, fireCanvas.height);
  sparks = sparks.filter((s) => s.life > 0);
  sparks.forEach((s) => {
    s.x += s.vx;
    s.y += s.vy;
    s.vy += 0.025;
    s.life -= 0.013;
    fireCtx.globalAlpha = Math.max(s.life, 0);
    fireCtx.fillStyle = s.color;
    fireCtx.beginPath();
    fireCtx.arc(s.x, s.y, 2.5, 0, Math.PI * 2);
    fireCtx.fill();
  });

  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  confetti = confetti.filter((c) => c.y < confettiCanvas.height + 20);
  confetti.forEach((c) => {
    c.x += c.vx;
    c.y += c.vy;
    c.angle += 0.15;
    confettiCtx.save();
    confettiCtx.translate(c.x, c.y);
    confettiCtx.rotate(c.angle);
    confettiCtx.fillStyle = c.color;
    confettiCtx.fillRect(-c.size / 2, -c.size / 4, c.size, c.size / 2);
    confettiCtx.restore();
  });

  requestAnimationFrame(animate);
}
animate();

if (!calm) {
  setInterval(() => {
    explode(Math.random() * fireCanvas.width, Math.random() * fireCanvas.height * 0.6);
  }, 900);
}
$("confettiBtn").addEventListener("click", launchConfetti);

/* ---------- Random wish ---------- */
const wishes = [
  "May 2027 bring you joy that stays all year. 🌟",
  "May every goal you set find its way to you. 🎯",
  "Here's to good health and loud laughter! 😄",
  "May you find friends who feel like home. 🤝",
  "May you learn something that changes your world. 📚",
  "May your bravest dream take its first step. 🚀",
  "Wishing you calm days and sparkling nights. ✨"
];
let lastWish = "";

$("randomBtn").addEventListener("click", () => {
  lastWish = random(wishes.filter((w) => w !== lastWish));
  $("randomWish").textContent = lastWish;
});

/* ---------- Theme switcher ---------- */
const themes = ["", "sunset", "ocean"];
let themeIndex = 0;

$("themeBtn").addEventListener("click", () => {
  themeIndex = (themeIndex + 1) % themes.length;
  document.documentElement.dataset.theme = themes[themeIndex];
});

/* ---------- Greeting popup ---------- */
const popup = $("popup");

$("wishBtn").addEventListener("click", () => popup.showModal());
$("closeBtn").addEventListener("click", () => popup.close());

function greet() {
  const name = $("nameInput").value.trim() || "Friend";
  $("greeting").textContent = `Happy New Year, ${name}! ${random(wishes)}`;
  launchConfetti();
  // Move confetti inside the open dialog so it appears above it
  popup.appendChild(confettiCanvas);
}
$("greetBtn").addEventListener("click", greet);
$("nameInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") greet();
});
popup.addEventListener("close", () => document.body.prepend(confettiCanvas));

/* ---------- Goals ---------- */
const goals = document.querySelectorAll(".goal");

goals.forEach((goal) => {
  goal.addEventListener("click", () => {
    const chosen = goal.getAttribute("aria-pressed") !== "true";
    goal.setAttribute("aria-pressed", chosen);

    const count = document.querySelectorAll('.goal[aria-pressed="true"]').length;
    $("bar").style.width = (count / goals.length) * 100 + "%";
    $("goalText").textContent = count === goals.length
      ? "All 6 dreams chosen. 2027 is going to be yours! 🌟"
      : `${count} of ${goals.length} dreams chosen`;
    if (count === goals.length) launchConfetti();
  });
});
