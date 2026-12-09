const WIDTH = 1200;
const HEIGHT = 675;
const MAX_PITCH = Math.PI / 4;
const BASE_SCROLL_SPEED = 150;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const randomBetween = (min, max) => min + Math.random() * (max - min);

function createCloudLayer(count, minScale, maxScale, speedFactor, alpha) {
  return Array.from({ length: count }, (_, index) => {
    const scale = randomBetween(minScale, maxScale);
    return {
      x: (index / count) * WIDTH + randomBetween(-70, 70),
      y: randomBetween(55, HEIGHT - 55),
      scale,
      speedFactor,
      alpha: alpha * randomBetween(0.82, 1),
    };
  });
}

function drawCloud(ctx, cloud) {
  const { x, y, scale, alpha } = cloud;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.shadowColor = "rgba(69, 137, 164, 0.14)";
  ctx.shadowBlur = 7 * scale;
  ctx.shadowOffsetY = 3 * scale;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.ellipse(x - 34 * scale, y + 7 * scale, 31 * scale, 17 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 10 * scale, y - 3 * scale, 32 * scale, 23 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 19 * scale, y - 8 * scale, 36 * scale, 29 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 49 * scale, y + 5 * scale, 29 * scale, 18 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlane(ctx, plane, sprite) {
  if (!sprite.complete || sprite.naturalWidth === 0) return;
  ctx.save();
  ctx.translate(plane.x, plane.y);
  ctx.rotate(plane.angle);
  ctx.drawImage(sprite, -127, -117.5, 260, 280);
  ctx.restore();
}

export function mount(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D is not available in this browser.");

  const planeSprite = new Image();
  planeSprite.src = "./_/theme/plane.png";

  const keys = new Set();
  const plane = { x: 262, y: HEIGHT * 0.49, angle: 0 };
  const distantClouds = createCloudLayer(8, 0.58, 0.9, 0.22, 0.62);
  const nearerClouds = createCloudLayer(5, 0.9, 1.28, 0.48, 0.86);
  let previousTimestamp = 0;
  let animationFrame = 0;
  let destroyed = false;

  function draw(timestamp) {
    const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    sky.addColorStop(0, "#64c8ef");
    sky.addColorStop(1, "#c8f0fb");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    for (const cloud of distantClouds) drawCloud(ctx, cloud);
    for (const cloud of nearerClouds) drawCloud(ctx, cloud);
    drawPlane(ctx, plane, planeSprite);
  }

  function frame(timestamp) {
    if (destroyed) return;
    const dt = previousTimestamp === 0 ? 0 : Math.min((timestamp - previousTimestamp) / 1000, 0.04);
    previousTimestamp = timestamp;

    if (keys.has("ArrowUp")) {
      plane.angle = Math.max(-MAX_PITCH, plane.angle - 1.15 * dt);
    }
    if (keys.has("ArrowDown")) {
      plane.angle = Math.min(MAX_PITCH, plane.angle + 1.15 * dt);
    }

    const scrollSpeed = BASE_SCROLL_SPEED * (1 + (plane.angle / MAX_PITCH) * 0.16);
    plane.y = clamp(plane.y + Math.sin(plane.angle) * 230 * dt, 100, HEIGHT - 100);

    for (const cloud of [...distantClouds, ...nearerClouds]) {
      cloud.x -= scrollSpeed * cloud.speedFactor * dt;
      if (cloud.x < -110 * cloud.scale) {
        cloud.x = WIDTH + randomBetween(90, 300);
        cloud.y = randomBetween(55, HEIGHT - 55);
      }
    }

    draw(timestamp);
    animationFrame = window.requestAnimationFrame(frame);
  }

  function keyDown(event) {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    keys.add(event.key);
  }

  function keyUp(event) {
    keys.delete(event.key);
  }

  function clearKeys() {
    keys.clear();
  }

  window.addEventListener("keydown", keyDown, { passive: false });
  window.addEventListener("keyup", keyUp);
  window.addEventListener("blur", clearKeys);
  draw(0);
  animationFrame = window.requestAnimationFrame(frame);

  return {
    destroy() {
      destroyed = true;
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
      window.removeEventListener("blur", clearKeys);
      keys.clear();
    },
  };
}
