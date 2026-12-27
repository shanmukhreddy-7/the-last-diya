const canvas = document.createElement("canvas");
canvas.width = canvas.height = 1200;
document.querySelector("#board").append(canvas);
const c = canvas.getContext("2d");
const tau = Math.PI * 2;
const gold = "#ffc36b";
function oval(x, y, r, h, fill, stroke, width = 0.2) {
  c.beginPath();
  c.ellipse(x, y, r, h, 0, 0, tau);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.stroke();
  }
}
function glow(x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "transparent");
  oval(x, y, r, r, g);
}
function mandala() {
  c.save();
  c.translate(50, 50);
  oval(0, 0, 48, 48, "#0b1329f2", "#986c42");
  for (const r of [11, 24, 40, 44, 47])
    oval(0, 0, r, r, null, "#edb36555", 0.12);
  for (let i = 0; i < 96; i++) {
    c.rotate(tau / 96);
    oval(
      0,
      -45.6,
      i % 4 ? 0.21 : 0.61,
      i % 4 ? 0.21 : 0.91,
      i % 4 ? "#ba8859" : "#ffc477",
    );
    if (i % 4 === 0) {
      oval(0, -33, 4, 11, "#21416040", "#c8925544", 0.13);
      oval(0, -40, 1.6, 3.4, "#91355066", "#f28e6466", 0.1);
    }
    if (i % 8 === 0) {
      oval(0, -15, 5.4, 15, "#20466350", "#89a8a835", 0.15);
      oval(0, -10, 3, 10, "#6e326248", "#f8a56c55", 0.1);
    }
  }
  c.restore();
}
c.scale(12, 12);
mandala();
const base = document.createElement("canvas");
base.width = base.height = 1200;
base.getContext("2d").drawImage(canvas, 0, 0);
function lamp(x, y, lit, current, lotus, hint, t) {
  c.save();
  c.translate(x, y);
  if (lotus) {
    for (let i = 0; i < 10; i++) {
      c.rotate(tau / 10);
      oval(0, -4, 1.4, 2.5, "#ed5299", "#ffaabc");
    }
  }
  if (lit) glow(0, -1, 12, "#ff9414ba");
  if (current || hint)
    oval(
      0,
      0,
      6 + 0.36 * Math.sin(t * 4),
      6 + 0.36 * Math.sin(t * 4),
      null,
      hint ? "#7fffe8" : gold,
      0.45,
    );
  oval(0, 1.8, 4.7, 3, "#06092299");
  const grad = c.createLinearGradient(0, 0, 0, 4);
  grad.addColorStop(0, "#ff9d45");
  grad.addColorStop(1, "#6f221a");
  oval(0, 0.85, 4.6, 3, grad, "#ffaf62");
  oval(0, 0, 4.65, 2.6, lit ? "#f6811e" : "#401d29", "#ffbd6d", 0.45);
  for (let i = -2; i <= 2; i++)
    oval(i * 1.23, 3.2 - i * i * 0.14, 0.18, 0.2, "#ffdf83");
  oval(0, -0.6, 0.38, 1.1, lit ? "#ffed78" : "#c79870");
  if (lit) {
    const size = current ? 1.18 : 0.75;
    c.scale(size, size + 0.05 * Math.sin(t * 7 + x));
    glow(0, -3, 6, "#ffcd35");
    c.beginPath();
    c.moveTo(0, -0.4);
    c.bezierCurveTo(-4, -1, -0.5, -5, 0.35 * Math.sin(t * 4), -7);
    c.bezierCurveTo(0.6, -4, 4, -1, 0, -0.4);
    c.fillStyle = "#fff59e";
    c.fill();
    oval(0, -2.2, 0.86, 1.55, "white");
  }
  c.restore();
}
export function draw(p, path, used, hint, t) {
  c.clearRect(0, 0, 100, 100);
  c.drawImage(base, 0, 0, 100, 100);
  const current = path.at(-1);
  p.edges.forEach(([a, b], i) => {
    const lit = used.has(i),
      available = !lit && [a, b].includes(current);
    c.save();
    c.beginPath();
    c.moveTo(...p.points[a]);
    c.lineTo(...p.points[b]);
    c.lineWidth = lit ? 0.85 : 0.48;
    c.strokeStyle = lit ? "#ffe381" : available ? "#ffe9c3" : "#8993b5";
    if (lit) {
      c.shadowBlur = 22;
      c.shadowColor = "#ff8c00";
    } else c.setLineDash([1, 1]);
    c.stroke();
    c.restore();
    if (available) {
      const end = p.points[current === a ? b : a],
        start = p.points[current];
      const f = (t * 0.7) % 1;
      const [x, y] = start.map((s, j) => s + (end[j] - s) * f);
      glow(x, y, 2, "#ffd053");
      oval(x, y, 0.46, 0.46, "white");
    }
  });
  p.points.forEach(([x, y], i) =>
    lamp(
      x,
      y,
      path.includes(i),
      current === i,
      p.lotus.includes(i) && !path.includes(i),
      hint === i,
      t,
    ),
  );
}
