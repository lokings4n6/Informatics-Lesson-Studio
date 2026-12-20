import { ScenePalette, VideoIllustrationKind } from './videoVisuals';

export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerRadius: number,
  innerRadius: number
) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerRadius);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerRadius, cy + Math.sin(rot) * outerRadius);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerRadius, cy + Math.sin(rot) * innerRadius);
    rot += step;
  }
  ctx.closePath();
}

function drawGraphicsCompare(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  progress: number
) {
  const midX = x + w / 2;
  const leftW = w * 0.45;
  const rightX = midX + 10;
  const cardH = h - 42;

  // Left card: Bitmap pixelated preview
  roundRectPath(ctx, x + 12, y + 12, leftW - 12, cardH, 12);
  ctx.fillStyle = '#FFF7ED';
  ctx.fill();
  ctx.strokeStyle = '#FDBA74';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const pixCx = x + 12 + (leftW - 12) / 2;
  const pixCy = y + 72;
  const cell = 11;
  const grid = [
    '0011100',
    '0122210',
    '1233321',
    '1234321',
    '1233321',
    '0122210',
    '0011100',
  ];
  const palette: Record<string, string> = {
    '1': '#F97316',
    '2': '#FB923C',
    '3': '#FDE047',
    '4': '#FFFFFF',
  };
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      const key = grid[r][c];
      if (key === '0') continue;
      ctx.fillStyle = palette[key];
      ctx.fillRect(
        pixCx - (grid[r].length * cell) / 2 + c * cell,
        pixCy - (grid.length * cell) / 2 + r * cell,
        cell - 1,
        cell - 1
      );
    }
  }
  ctx.fillStyle = '#9A3412';
  ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Ảnh điểm ảnh', pixCx, y + cardH - 18);
  ctx.fillStyle = '#C2410C';
  ctx.font = '500 11px "DM Sans", sans-serif';
  ctx.fillText('Phóng to dễ vỡ hạt', pixCx, y + cardH - 2);

  // Right card: Crisp vector flower/star
  roundRectPath(ctx, rightX, y + 12, leftW - 12, cardH, 12);
  ctx.fillStyle = '#F0F9FF';
  ctx.fill();
  ctx.strokeStyle = '#7DD3FC';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const vecCx = rightX + (leftW - 12) / 2;
  const vecCy = y + 72;
  const pulse = 1 + Math.sin(progress * Math.PI * 2) * 0.05;
  ctx.save();
  ctx.translate(vecCx, vecCy);
  ctx.scale(pulse, pulse);
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 4);
    ctx.beginPath();
    ctx.ellipse(0, -19, 8, 17, 0, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 === 0 ? '#0284C7' : '#38BDF8';
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#FACC15';
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#0C4A6E';
  ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Hình vectơ', vecCx, y + cardH - 18);
  ctx.fillStyle = '#0369A1';
  ctx.font = '500 11px "DM Sans", sans-serif';
  ctx.fillText('Luôn sắc nét khi phóng', vecCx, y + cardH - 2);

  // Center VS badge
  ctx.beginPath();
  ctx.arc(midX, y + 74, 15, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#CBD5E1';
  ctx.stroke();
  ctx.fillStyle = '#475569';
  ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('VS', midX, y + 78);
  ctx.textAlign = 'left';
}

function drawGraphicsLayers(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  progress: number
) {
  const cx = x + w / 2;
  const cy = y + h / 2 - 12;
  const spread = Math.sin(progress * Math.PI) * 14;

  // Back shadow layer label
  roundRectPath(ctx, cx - 108, cy - 58 - spread * 0.4, 216, 130, 12);
  ctx.fillStyle = '#DC2626';
  ctx.fill();
  ctx.strokeStyle = '#FEE2E2';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Soft badge: Layer 1
  roundRectPath(ctx, cx - 100, cy - 50 - spread * 0.4, 72, 22, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.fill();
  ctx.fillStyle = '#991B1B';
  ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Lớp dưới', cx - 88, cy - 35 - spread * 0.4);

  // Yellow star layer (top)
  ctx.save();
  ctx.translate(cx, cy + 4 + spread * 0.35);
  drawStar(ctx, 0, 0, 5, 42, 17);
  ctx.fillStyle = '#FACC15';
  ctx.fill();
  ctx.strokeStyle = '#FEF9C3';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Caption
  ctx.textAlign = 'center';
  ctx.fillStyle = '#334155';
  ctx.font = '600 12px "DM Sans", sans-serif';
  ctx.fillText('Nền đỏ ở lớp dưới → Ngôi sao vàng nổi bật phía trên', cx, y + h - 18);
  ctx.textAlign = 'left';
}

function drawGraphicsTools(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  // Mini bright design canvas mockup
  roundRectPath(ctx, x + 20, y + 18, w - 40, h - 50, 12);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Top mini toolbar
  roundRectPath(ctx, x + 20, y + 18, w - 40, 26, 12);
  ctx.fillStyle = '#E0F2FE';
  ctx.fill();
  ctx.fillRect(x + 20, y + 32, w - 40, 12);
  ['#EF4444', '#F59E0B', '#10B981'].forEach((col, i) => {
    ctx.beginPath();
    ctx.arc(x + 38 + i * 16, y + 31, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
  });

  // Left mini tool strip
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(x + 21, y + 44, 34, h - 77);
  ['#0284C7', '#0EA5E9', '#10B981', '#F59E0B'].forEach((c, idx) => {
    roundRectPath(ctx, x + 28, y + 54 + idx * 24, 20, 16, 4);
    ctx.fillStyle = c;
    ctx.fill();
  });

  // Colorful art shapes on canvas
  ctx.beginPath();
  ctx.arc(x + 128, y + 96, 28, 0, Math.PI * 2);
  ctx.fillStyle = '#38BDF8';
  ctx.fill();

  roundRectPath(ctx, x + 150, y + 72, 62, 48, 8);
  ctx.fillStyle = '#A7F3D0';
  ctx.fill();
  ctx.strokeStyle = '#059669';
  ctx.lineWidth = 2;
  ctx.stroke();

  drawStar(ctx, x + 245, y + 100, 5, 22, 10);
  ctx.fillStyle = '#FACC15';
  ctx.fill();

  // Bottom mini color swatches
  const swatches = ['#EF4444', '#F97316', '#FACC15', '#10B981', '#0284C7', '#6366F1', '#EC4899'];
  swatches.forEach((sw, idx) => {
    roundRectPath(ctx, x + 68 + idx * 31, y + h - 54, 24, 14, 4);
    ctx.fillStyle = sw;
    ctx.fill();
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = '#334155';
  ctx.font = '600 12px "DM Sans", sans-serif';
  ctx.fillText('Hộp công cụ · Vùng vẽ · Bảng màu trực quan', x + w / 2, y + h - 14);
  ctx.textAlign = 'left';
}

function drawMathGraph(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  accent: string
) {
  const gx = x + 36;
  const gy = y + 26;
  const gw = w - 72;
  const gh = h - 68;

  // Grid
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 6; i++) {
    const px = gx + (gw / 6) * i;
    ctx.beginPath();
    ctx.moveTo(px, gy);
    ctx.lineTo(px, gy + gh);
    ctx.stroke();
  }
  for (let j = 0; j <= 4; j++) {
    const py = gy + (gh / 4) * j;
    ctx.beginPath();
    ctx.moveTo(gx, py);
    ctx.lineTo(gx + gw, py);
    ctx.stroke();
  }

  // Axes
  const ox = gx + gw / 2;
  const oy = gy + gh * 0.78;
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(gx, oy);
  ctx.lineTo(gx + gw, oy);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(ox, gy + gh);
  ctx.lineTo(ox, gy);
  ctx.stroke();

  // Smooth parabola curve
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  for (let t = -1; t <= 1; t += 0.04) {
    const px = ox + t * (gw * 0.42);
    const py = oy - (1 - t * t) * (gh * 0.68);
    if (t === -1) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Highlight vertex dot
  ctx.beginPath();
  ctx.arc(ox, oy - gh * 0.68, 6.5, 0, Math.PI * 2);
  ctx.fillStyle = '#F59E0B';
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#334155';
  ctx.font = '600 12px "DM Sans", sans-serif';
  ctx.fillText('Biểu đồ & mối quan hệ trực quan', x + w / 2, y + h - 16);
  ctx.textAlign = 'left';
}

function drawChemistryLab(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  progress: number
) {
  const cx = x + w / 2;
  const cy = y + h / 2 - 6;

  // Orbital atom rings on left
  ctx.save();
  ctx.translate(cx - 56, cy - 8);
  [0, Math.PI / 3, -Math.PI / 3].forEach((rot) => {
    ctx.save();
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, 42, 16, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  });
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.fillStyle = '#0284C7';
  ctx.fill();
  ctx.restore();

  // Flask on right
  ctx.save();
  ctx.translate(cx + 58, cy);
  ctx.beginPath();
  ctx.moveTo(-14, -44);
  ctx.lineTo(14, -44);
  ctx.lineTo(14, -14);
  ctx.lineTo(42, 34);
  ctx.quadraticCurveTo(46, 44, 34, 44);
  ctx.lineTo(-34, 44);
  ctx.quadraticCurveTo(-46, 44, -42, 34);
  ctx.lineTo(-14, -14);
  ctx.closePath();
  ctx.fillStyle = '#F0FDF4';
  ctx.fill();
  ctx.strokeStyle = '#059669';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Liquid inside
  ctx.beginPath();
  ctx.moveTo(-28, 12);
  ctx.lineTo(28, 12);
  ctx.lineTo(39, 34);
  ctx.quadraticCurveTo(41, 41, 32, 41);
  ctx.lineTo(-32, 41);
  ctx.quadraticCurveTo(-41, 41, -39, 34);
  ctx.closePath();
  ctx.fillStyle = '#6EE7B7';
  ctx.fill();

  // Bubbles
  const bOff = (progress * 18) % 18;
  [
    { bx: -10, by: 28 - bOff, r: 5 },
    { bx: 8, by: 20 - bOff * 0.7, r: 4 },
    { bx: 0, by: 4 - bOff * 0.5, r: 3.5 },
  ].forEach((b) => {
    ctx.beginPath();
    ctx.arc(b.bx, b.by, b.r, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
  });
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#334155';
  ctx.font = '600 12px "DM Sans", sans-serif';
  ctx.fillText('Mô phỏng cấu trúc & hiện tượng thực nghiệm', cx, y + h - 16);
  ctx.textAlign = 'left';
}

function drawScienceNature(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const cx = x + w / 2;
  const cy = y + h / 2 - 12;

  // Radiant circle backdrop
  ctx.beginPath();
  ctx.arc(cx, cy, 56, 0, Math.PI * 2);
  ctx.fillStyle = '#D1FAE5';
  ctx.fill();

  // Stylized leaf
  ctx.save();
  ctx.translate(cx, cy + 4);
  ctx.rotate(-0.3);
  ctx.beginPath();
  ctx.moveTo(0, 42);
  ctx.bezierCurveTo(-48, 22, -48, -32, 0, -48);
  ctx.bezierCurveTo(48, -32, 48, 22, 0, 42);
  ctx.fillStyle = '#10B981';
  ctx.fill();
  ctx.strokeStyle = '#ECFDF5';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 40);
  ctx.lineTo(0, -34);
  ctx.stroke();
  [-14, 2, 18].forEach((vy) => {
    ctx.beginPath();
    ctx.moveTo(0, vy);
    ctx.lineTo(-18, vy - 12);
    ctx.moveTo(0, vy);
    ctx.lineTo(18, vy - 12);
    ctx.stroke();
  });
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#065F46';
  ctx.font = '600 12px "DM Sans", sans-serif';
  ctx.fillText('Khám phá tự nhiên & sự sống quanh ta', cx, y + h - 16);
  ctx.textAlign = 'left';
}

function drawLiteratureStory(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const cx = x + w / 2;
  const cy = y + h / 2 - 10;

  // Open illustrated book
  roundRectPath(ctx, cx - 102, cy - 46, 100, 92, 8);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  roundRectPath(ctx, cx + 2, cy - 46, 100, 92, 8);
  ctx.fillStyle = '#FFFBEB';
  ctx.fill();
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Left page lines
  ctx.fillStyle = '#CBD5E1';
  [0, 1, 2, 3, 4].forEach((i) => {
    roundRectPath(ctx, cx - 86, cy - 26 + i * 13, i === 4 ? 46 : 68, 5, 3);
    ctx.fill();
  });
  // Right page mini sun & bookmark
  ctx.beginPath();
  ctx.arc(cx + 52, cy - 8, 20, 0, Math.PI * 2);
  ctx.fillStyle = '#FDE68A';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + 52, cy - 8, 12, 0, Math.PI * 2);
  ctx.fillStyle = '#F59E0B';
  ctx.fill();
  ctx.fillStyle = '#D97706';
  ctx.fillRect(cx + 76, cy - 46, 12, 36);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#334155';
  ctx.font = '600 12px "DM Sans", sans-serif';
  ctx.fillText('Đọc hiểu ngữ liệu & cảm thụ nội dung', cx, y + h - 16);
  ctx.textAlign = 'left';
}

function drawHistoryTimeline(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  accent: string
) {
  const cy = y + h / 2 - 12;
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 38, cy);
  ctx.lineTo(x + w - 38, cy);
  ctx.stroke();

  const labels = ['Bối cảnh', 'Diễn biến', 'Ý nghĩa'];
  const colors = ['#F59E0B', accent, '#10B981'];
  labels.forEach((lbl, idx) => {
    const px = x + 64 + idx * ((w - 128) / 2);
    ctx.beginPath();
    ctx.arc(px, cy, 14, 0, Math.PI * 2);
    ctx.fillStyle = colors[idx];
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(String(idx + 1), px, cy + 4);

    ctx.fillStyle = '#1E293B';
    ctx.font = '600 12px "DM Sans", sans-serif';
    ctx.fillText(lbl, px, cy + 36);
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = '#475569';
  ctx.font = '600 12px "DM Sans", sans-serif';
  ctx.fillText('Trục sự kiện rõ ràng theo dòng thời gian', x + w / 2, y + h - 16);
  ctx.textAlign = 'left';
}

function drawGeographyGlobe(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const cx = x + w / 2;
  const cy = y + h / 2 - 12;

  ctx.beginPath();
  ctx.arc(cx, cy, 52, 0, Math.PI * 2);
  ctx.fillStyle = '#BAE6FD';
  ctx.fill();
  ctx.strokeStyle = '#0284C7';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Continents shapes
  ctx.fillStyle = '#34D399';
  ctx.beginPath();
  ctx.ellipse(cx - 18, cy - 10, 18, 22, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx + 20, cy + 12, 16, 12, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Latitude rings
  ctx.strokeStyle = 'rgba(2, 132, 199, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 52, 18, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx, cy, 20, 52, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#0C4A6E';
  ctx.font = '600 12px "DM Sans", sans-serif';
  ctx.fillText('Không gian địa lý, bản đồ & khí hậu', cx, y + h - 16);
  ctx.textAlign = 'left';
}

function drawLanguageDialogue(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  accent: string
) {
  // Speech bubble 1
  roundRectPath(ctx, x + 32, y + 28, w - 110, 50, 14);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Ask & Explore', x + 52, y + 58);

  // Speech bubble 2
  roundRectPath(ctx, x + 78, y + 92, w - 110, 50, 14);
  ctx.fillStyle = '#FEF3C7';
  ctx.fill();
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = '#92400E';
  ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Share & Speak', x + 98, y + 122);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#334155';
  ctx.font = '600 12px "DM Sans", sans-serif';
  ctx.fillText('Thực hành giao tiếp & từ vựng theo chủ đề', x + w / 2, y + h - 16);
  ctx.textAlign = 'left';
}

function drawGeneralMindmap(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  accent: string,
  accentSoft: string
) {
  const cx = x + w / 2;
  const cy = y + h / 2 - 12;

  const nodes = [
    { nx: cx - 96, ny: cy - 36, color: '#38BDF8', label: 'Ý chính' },
    { nx: cx + 96, ny: cy - 36, color: '#10B981', label: 'Ví dụ' },
    { nx: cx - 96, ny: cy + 38, color: '#F59E0B', label: 'Ghi nhớ' },
    { nx: cx + 96, ny: cy + 38, color: '#8B5CF6', label: 'Áp dụng' },
  ];

  // Connectors
  nodes.forEach((n) => {
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(n.nx, n.ny);
    ctx.stroke();
  });

  // Outer topic cards
  nodes.forEach((n) => {
    roundRectPath(ctx, n.nx - 42, n.ny - 18, 84, 36, 10);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = n.color;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#1E293B';
    ctx.font = '700 11.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(n.label, n.nx, n.ny + 4);
  });

  // Center node
  ctx.beginPath();
  ctx.arc(cx, cy, 34, 0, Math.PI * 2);
  ctx.fillStyle = accentSoft;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, 26, 0, Math.PI * 2);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Bài học', cx, cy + 4);

  ctx.fillStyle = '#475569';
  ctx.font = '600 12px "DM Sans", sans-serif';
  ctx.fillText('Hệ thống hóa kiến thức sinh động & dễ hiểu', cx, y + h - 16);
  ctx.textAlign = 'left';
}

export function drawSceneIllustration(
  ctx: CanvasRenderingContext2D,
  kind: VideoIllustrationKind,
  x: number,
  y: number,
  w: number,
  h: number,
  palette: ScenePalette,
  progress: number
) {
  ctx.save();
  // Clean elevated white illustration card
  roundRectPath(ctx, x, y, w, h, 16);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.clip();

  switch (kind) {
    case 'graphics_compare':
      drawGraphicsCompare(ctx, x, y, w, h, progress);
      break;
    case 'graphics_layers':
      drawGraphicsLayers(ctx, x, y, w, h, progress);
      break;
    case 'graphics_tools':
      drawGraphicsTools(ctx, x, y, w, h);
      break;
    case 'math_graph':
      drawMathGraph(ctx, x, y, w, h, palette.accent);
      break;
    case 'chemistry_lab':
      drawChemistryLab(ctx, x, y, w, h, progress);
      break;
    case 'science_nature':
      drawScienceNature(ctx, x, y, w, h);
      break;
    case 'literature_story':
      drawLiteratureStory(ctx, x, y, w, h);
      break;
    case 'history_timeline':
      drawHistoryTimeline(ctx, x, y, w, h, palette.accent);
      break;
    case 'geography_globe':
      drawGeographyGlobe(ctx, x, y, w, h);
      break;
    case 'language_dialogue':
      drawLanguageDialogue(ctx, x, y, w, h, palette.accent);
      break;
    default:
      drawGeneralMindmap(ctx, x, y, w, h, palette.accent, palette.accentSoft);
      break;
  }

  ctx.restore();
}
