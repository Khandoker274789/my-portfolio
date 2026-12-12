// A floating "network" of dots drawn on the <canvas id="bg">.
// Dots are attracted to your mouse and the colours follow the current theme.
export function startParticles() {
  const canvas = document.getElementById("bg");
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let width, height, dots;
  const mouse = { x: -9999, y: -9999 };
  let colors = readColors();

  // Read the accent colours from the active CSS theme
  function readColors() {
    const css = getComputedStyle(document.documentElement);
    return {
      dot: css.getPropertyValue("--accent").trim(),
      line: css.getPropertyValue("--accent2").trim(),
    };
  }

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    const count = Math.min(90, Math.floor((width * height) / 18000));
    dots = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 1.6 + 0.8,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    for (const d of dots) {
      // gentle pull towards the mouse
      const dx = mouse.x - d.x;
      const dy = mouse.y - d.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 160) {
        d.x += dx * 0.004;
        d.y += dy * 0.004;
      }

      d.x += d.vx;
      d.y += d.vy;
      if (d.x < 0 || d.x > width) d.vx *= -1;
      if (d.y < 0 || d.y > height) d.vy *= -1;

      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = colors.dot;
      ctx.globalAlpha = 0.8;
      ctx.fill();
    }

    // draw a line between dots that are close to each other
    for (let i = 0; i < dots.length; i++) {
      for (let j = i + 1; j < dots.length; j++) {
        const dist = Math.hypot(dots[i].x - dots[j].x, dots[i].y - dots[j].y);
        if (dist < 130) {
          ctx.beginPath();
          ctx.moveTo(dots[i].x, dots[i].y);
          ctx.lineTo(dots[j].x, dots[j].y);
          ctx.strokeStyle = colors.line;
          ctx.globalAlpha = (1 - dist / 130) * 0.35;
          ctx.stroke();
        }
      }
    }

    if (!reduceMotion) requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  // Re-read the colours whenever the theme changes
  window.addEventListener("themechange", () => {
    colors = readColors();
    if (reduceMotion) draw();
  });

  resize();
  draw();
}
