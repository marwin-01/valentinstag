// ---- Handy Check (Phone) ----
function isMobileDevice() {
  // Nur Bildschirmgröße prüfen - einfach und zuverlässig
  return window.innerWidth <= 768;
}

const isPhone = isMobileDevice();

// ---- Shared Elements ----
// ---- Shared Elements ----
const noBtn = document.getElementById("noBtn");
const yesBtn = document.getElementById("yesBtn");
const buttonsRow = document.getElementById("buttonsRow");
const hint = document.getElementById("hint");
const greeting = document.getElementById("greeting");
const question = document.getElementById("question");

const countdownWrap = document.getElementById("countdownWrap");
const countdownEl = document.getElementById("countdown");

const photoFrame = document.getElementById("photoFrame");
const polaroidImg = document.getElementById("polaroidImg");
const bouquet = document.getElementById("bouquet");

const mobileGate = document.getElementById("mobileGate");
const emojiBtn = document.getElementById("emojiBtn");

// ---- Helper Functions ----
function launchConfetti(){
  const pieces = 140;
  for (let i = 0; i < pieces; i++){
    const c = document.createElement("div");
    c.className = "confetti";
    c.style.left = (Math.random() * 100) + "vw";
    c.style.setProperty("--h", Math.floor(Math.random() * 360));
    c.style.setProperty("--r", Math.floor(Math.random() * 360) + "deg");
    c.style.animationDuration = (2.0 + Math.random() * 2.8).toFixed(2) + "s";
    c.style.animationDelay = (Math.random() * 0.12).toFixed(2) + "s";
    c.style.width = (6 + Math.random() * 10).toFixed(0) + "px";
    c.style.height = (10 + Math.random() * 18).toFixed(0) + "px";
    document.body.appendChild(c);
    c.addEventListener("animationend", () => c.remove());
  }
}

let forceValentine = false;
let developed = false;

function developPolaroid(){
  if (developed) return;
  developed = true;
  requestAnimationFrame(() => {
    photoFrame.classList.add("reveal");
  });
}

function startCountdown(){
  const target = new Date(2026, 1, 14, 0, 0, 0); // 14. Feb 2026
  const pad2 = (n) => String(n).padStart(2, "0");

  function tick(){
    let diff = target - new Date();
    if (forceValentine) diff = 0;
    if (diff < 0) diff = 0;

    const totalSeconds = Math.floor(diff / 1000);
    const days = Math.floor(totalSeconds / (24 * 3600));
    const hours = Math.floor((totalSeconds % (24 * 3600)) / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    countdownEl.textContent = `${days}d ${pad2(hours)}:${pad2(mins)}:${pad2(secs)}`;

    const isValentineNow = (diff === 0);

    bouquet.style.display = isValentineNow ? "block" : "none";
    if (isValentineNow) developPolaroid();
  }

  tick();
  setInterval(tick, 1000);
}

function showCountdownView(){
  // Startscreen weg
  try { greeting.remove(); } catch {}
  try { question.remove(); } catch {}
  if (buttonsRow) buttonsRow.style.display = "none";
  if (hint) hint.style.display = "none";
  try { noBtn && noBtn.remove(); } catch {}

  // Countdown view anzeigen
  countdownWrap.style.display = "flex";

  startCountdown();
}

// Bild fehlt? -> Kein Drama
if (polaroidImg) {
  polaroidImg.addEventListener("error", () => {
    // silent
  });
}

// ---- Mobile vs Desktop Logic ----
if (isPhone) {
  // Mobile: Zeige Gate mit "Was habe ich dir gesagt"
  console.log("Mobile detected - showing gate");
  
  if (mobileGate) {
    mobileGate.hidden = false;
    mobileGate.style.display = "flex";
    document.documentElement.style.background = "#fff";
    document.body.style.background = "#fff";

    // Klick auf Emoji -> Countdown
    if (emojiBtn) {
      emojiBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        mobileGate.hidden = true;
        mobileGate.style.display = "none";
        document.documentElement.style.background = "";
        document.body.style.background = "";
        showCountdownView();
      });
    }

    // Optional: auch Klick auf gesamtes Gate erlauben
    mobileGate.style.cursor = "pointer";
    mobileGate.addEventListener("click", () => {
      mobileGate.hidden = true;
      mobileGate.style.display = "none";
      document.documentElement.style.background = "";
      document.body.style.background = "";
      showCountdownView();
    });
  } else {
    console.error("mobileGate element not found!");
  }

} else {
  // Desktop: Normale Ja/Nein Logik
  console.log("Desktop detected - showing normal view");
  
  if (mobileGate) {
    mobileGate.hidden = true;
    mobileGate.style.display = "none";
  }

  let moved = false;
  let accepted = false;

  let proximity = 110;
  const smallProximity = 55;
  let lastJump = 0;

  function activateNoFloating(){
    if (moved) return;
    moved = true;
    proximity = smallProximity;

    const rect = noBtn.getBoundingClientRect();
    const placeholder = document.createElement("span");
    placeholder.style.display = "inline-block";
    placeholder.style.width = rect.width + "px";
    placeholder.style.height = rect.height + "px";
    buttonsRow.replaceChild(placeholder, noBtn);

    document.body.appendChild(noBtn);
    noBtn.style.position = "absolute";
    noBtn.style.zIndex = "10";
  }

  function jumpNo(){
    if (accepted) return;

    const now = Date.now();
    if (now - lastJump < 140) return;
    lastJump = now;

    activateNoFloating();

    const pad = 12;
    const w = noBtn.offsetWidth;
    const h = noBtn.offsetHeight;

    const maxX = Math.max(pad, window.innerWidth - w - pad);
    const maxY = Math.max(pad, window.innerHeight - h - pad);

    const x = pad + Math.random() * (maxX - pad);
    const y = pad + Math.random() * (maxY - pad);

    noBtn.style.left = x + "px";
    noBtn.style.top  = y + "px";
  }

  noBtn.addEventListener("pointerdown", (e) => { e.preventDefault(); jumpNo(); });
  noBtn.addEventListener("click", (e) => { e.preventDefault(); jumpNo(); });

  yesBtn.addEventListener("pointerdown", () => { if (!moved && !accepted) jumpNo(); });

  document.addEventListener("mousemove", (e) => {
    if (accepted) return;
    const r = noBtn.getBoundingClientRect();
    const bx = r.left + r.width / 2;
    const by = r.top  + r.height / 2;
    if (Math.hypot(e.clientX - bx, e.clientY - by) < proximity) {
      jumpNo();
    }
  });

  yesBtn.addEventListener("click", () => {
    if (accepted) return;
    accepted = true;

    launchConfetti();
    showCountdownView();
  });
}
