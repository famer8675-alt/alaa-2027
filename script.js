const canvas = document.getElementById("love-canvas");
const ctx = canvas.getContext("2d");
const heroContent = document.getElementById("hero-content");
const openLetterBtn = document.getElementById("open-letter-btn");
const closeLetterBtn = document.getElementById("close-letter-btn");
const letterModal = document.getElementById("letter-modal");

let width, height;
const branches = [];
const blooms = [];
const floatingHearts = [];
const clickHearts = [];
let treeFinished = false;

const heartColors = ["#ff0a54", "#ff477e", "#ff7096", "#ff85a1", "#fbb1bd", "#c9184a"];

function resize() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
}
window.addEventListener("resize", resize);
resize();

/* رسم شكل قلب صغير على الـ Canvas */
function drawHeartShape(x, y, size, color, alpha = 1, rotation = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  const s = size / 15;
  ctx.moveTo(0, 3 * s);
  ctx.bezierCurveTo(0, 0, -7 * s, 0, -7 * s, 4 * s);
  ctx.bezierCurveTo(-7 * s, 8 * s, 0, 12 * s, 0, 15 * s);
  ctx.bezierCurveTo(0, 12 * s, 7 * s, 8 * s, 7 * s, 4 * s);
  ctx.bezierCurveTo(7 * s, 0, 0, 0, 0, 3 * s);
  ctx.fill();
  ctx.restore();
}

/* بناء أغصان الشجرة تدريجياً */
function createBranch(x, y, angle, length, widthBranch, depth) {
  branches.push({
    x,
    y,
    angle,
    length,
    currentLen: 0,
    width: widthBranch,
    depth,
    grown: false,
    spawned: false
  });
}

function initTree() {
  branches.length = 0;
  blooms.length = 0;
  const startY = height * 0.72;
  const trunkLen = Math.min(height * 0.17, 125);
  createBranch(width / 2, startY, -Math.PI / 2, trunkLen, 9, 0);
}

/* قلوب متساقطة في الخلفية */
for (let i = 0; i < 32; i++) {
  floatingHearts.push({
    x: Math.random() * width,
    y: Math.random() * height,
    size: Math.random() * 9 + 5,
    speedY: Math.random() * 0.8 + 0.35,
    drift: Math.random() * 0.6 - 0.3,
    rot: Math.random() * Math.PI,
    color: heartColors[Math.floor(Math.random() * heartColors.length)],
    alpha: Math.random() * 0.45 + 0.15
  });
}

/* تفاعل اللمس: إطلاق قلوب من مكان إصبعها */
function spawnBurst(x, y) {
  for (let i = 0; i < 10; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = Math.random() * 3.5 + 1.2;
    clickHearts.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 1.5,
      size: Math.random() * 11 + 7,
      alpha: 1,
      rot: (Math.random() - 0.5) * 0.8,
      color: heartColors[Math.floor(Math.random() * heartColors.length)]
    });
  }
}

canvas.addEventListener("click", (e) => spawnBurst(e.clientX, e.clientY));
canvas.addEventListener("touchstart", (e) => {
  const t = e.touches[0];
  spawnBurst(t.clientX, t.clientY);
}, { passive: true });

/* أزرار فتح وإغلاق الرسالة */
openLetterBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  letterModal.classList.add("open");
  spawnBurst(width / 2, height / 2);
});

closeLetterBtn.addEventListener("click", () => {
  letterModal.classList.remove("open");
});

letterModal.addEventListener("click", (e) => {
  if (e.target === letterModal) letterModal.classList.remove("open");
});

/* حلقة الأنيميشن الرئيسية */
function animate() {
  ctx.clearRect(0, 0, width, height);

  // 1. القلوب المتطايرة في الخلفية
  floatingHearts.forEach((h) => {
    h.y -= h.speedY;
    h.x += Math.sin(h.y * 0.015) * 0.5 + h.drift;
    if (h.y < -20) {
      h.y = height + 20;
      h.x = Math.random() * width;
    }
    drawHeartShape(h.x, h.y, h.size, h.color, h.alpha, h.rot);
  });

  // 2. نمو أغصان الشجرة
  let allGrown = true;
  for (let i = 0; i < branches.length; i++) {
    const b = branches[i];
    if (b.currentLen < b.length) {
      b.currentLen += 2.6;
      allGrown = false;
    } else {
      b.grown = true;
    }

    const endX = b.x + Math.cos(b.angle) * b.currentLen;
    const endY = b.y + Math.sin(b.angle) * b.currentLen;

    ctx.strokeStyle = "#59253a";
    ctx.lineWidth = b.width;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // تفرع الأغصان الجديدة وتوليد قلوب الأزهار
    if (b.grown && !b.spawned) {
      b.spawned = true;
      if (b.depth < 6) {
        const spread = 0.36 + Math.random() * 0.14;
        createBranch(endX, endY, b.angle - spread, b.length * 0.78, b.width * 0.7, b.depth + 1);
        createBranch(endX, endY, b.angle + spread, b.length * 0.78, b.width * 0.7, b.depth + 1);
      }
      if (b.depth >= 3) {
        for (let k = 0; k < 5; k++) {
          blooms.push({
            x: endX + (Math.random() - 0.5) * 26,
            y: endY + (Math.random() - 0.5) * 26,
            size: 0,
            maxSize: Math.random() * 11 + 7,
            color: heartColors[Math.floor(Math.random() * heartColors.length)],
            rot: (Math.random() - 0.5) * 0.9
          });
        }
      }
    }
  }

  // 3. تفتح قلوب الشجرة
  blooms.forEach((bl) => {
    if (bl.size < bl.maxSize) bl.size += 0.35;
    drawHeartShape(bl.x, bl.y, bl.size, bl.color, 0.92, bl.rot);
  });

  if (allGrown && branches.length > 10 && !treeFinished) {
    treeFinished = true;
    setTimeout(() => heroContent.classList.add("show"), 350);
  }

  // 4. قلوب اللمس التفاعلية
  for (let i = clickHearts.length - 1; i >= 0; i--) {
    const ch = clickHearts[i];
    ch.x += ch.vx;
    ch.y += ch.vy;
    ch.alpha -= 0.018;
    if (ch.alpha <= 0) {
      clickHearts.splice(i, 1);
      continue;
    }
    drawHeartShape(ch.x, ch.y, ch.size, ch.color, ch.alpha, ch.rot);
  }

  requestAnimationFrame(animate);
}

initTree();
animate();