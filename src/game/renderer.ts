import { ARENA_HEIGHT, ARENA_WIDTH, FLOOR_Y, OPPONENTS, RING_LEFT, RING_RIGHT } from './constants';
import type { FighterState, MatchState, OpponentId } from './types';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawArenaBackdrop(
  ctx: CanvasRenderingContext2D,
  time: number,
  ropeBounceLeft: number,
  ropeBounceRight: number,
  finisherFlash: number,
): void {
  // Deep retro-neon arena sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, ARENA_HEIGHT);
  skyGrad.addColorStop(0, '#070412');
  skyGrad.addColorStop(0.52, '#160b2e');
  skyGrad.addColorStop(1, '#090614');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);

  // Subtle horizontal arcade horizon glow
  const horizonGlow = ctx.createRadialGradient(
    ARENA_WIDTH * 0.5,
    FLOOR_Y - 120,
    40,
    ARENA_WIDTH * 0.5,
    FLOOR_Y - 100,
    540,
  );
  horizonGlow.addColorStop(0, 'rgba(236, 72, 153, 0.24)');
  horizonGlow.addColorStop(0.55, 'rgba(139, 92, 246, 0.14)');
  horizonGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = horizonGlow;
  ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);

  // Animated spotlights sweeping gently
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const baseAngle = (i - 1) * 0.28 + Math.sin(time * (0.7 + i * 0.2) + i) * 0.08;
    const originX = ARENA_WIDTH * (0.25 + i * 0.25);
    const beamGrad = ctx.createLinearGradient(originX, 0, originX + Math.sin(baseAngle) * 520, FLOOR_Y);
    const hue = i === 1 ? '236, 72, 153' : i === 0 ? '56, 189, 248' : '168, 85, 247';
    beamGrad.addColorStop(0, `rgba(${hue}, 0.22)`);
    beamGrad.addColorStop(1, `rgba(${hue}, 0)`);
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(originX - 24, 0);
    ctx.lineTo(originX + 24, 0);
    ctx.lineTo(originX + Math.sin(baseAngle) * 520 + 165, FLOOR_Y);
    ctx.lineTo(originX + Math.sin(baseAngle) * 520 - 165, FLOOR_Y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Animated arena crowd silhouettes (2 depth tiers)
  for (let row = 0; row < 2; row++) {
    const baseY = 395 + row * 38;
    const count = 34;
    const spacing = ARENA_WIDTH / count;
    for (let i = 0; i < count; i++) {
      const bob = Math.sin(time * (3.2 + (i % 3) * 0.5) + i * 0.9 + row * 1.4) * (row === 0 ? 4 : 6);
      const cx = i * spacing + (row % 2 === 0 ? 12 : 24);
      const cy = baseY + bob;
      ctx.fillStyle = row === 0 ? '#1b1136' : '#120a27';
      // Shoulders
      ctx.beginPath();
      ctx.arc(cx, cy + 26, 20, Math.PI, 0);
      ctx.fill();
      // Head
      ctx.beginPath();
      ctx.arc(cx, cy, 10, 0, Math.PI * 2);
      ctx.fill();

      // Occasional cheering raised arm / glow stick
      if ((i + row) % 5 === 0) {
        const wave = Math.sin(time * 5 + i) * 4;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(244, 114, 182, 0.55)' : 'rgba(56, 189, 248, 0.55)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cx + 12, cy + 12);
        ctx.lineTo(cx + 16 + wave, cy - 12);
        ctx.stroke();
      }
    }
  }

  // Ring apron & perspective floor mat
  const matTop = FLOOR_Y - 58;
  const matGrad = ctx.createLinearGradient(0, matTop, 0, ARENA_HEIGHT);
  matGrad.addColorStop(0, '#201342');
  matGrad.addColorStop(0.55, '#150c2e');
  matGrad.addColorStop(1, '#090514');
  ctx.fillStyle = matGrad;
  ctx.beginPath();
  ctx.moveTo(RING_LEFT - 48, matTop);
  ctx.lineTo(RING_RIGHT + 48, matTop);
  ctx.lineTo(ARENA_WIDTH + 60, ARENA_HEIGHT);
  ctx.lineTo(-60, ARENA_HEIGHT);
  ctx.closePath();
  ctx.fill();

  // Mat center crown emblem
  ctx.save();
  ctx.translate(ARENA_WIDTH * 0.5, FLOOR_Y + 26);
  ctx.scale(1.9, 0.42);
  ctx.strokeStyle = 'rgba(236, 72, 153, 0.35)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 95, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 72, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Ring front edge neon trim
  ctx.strokeStyle = '#ec4899';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y + 95);
  ctx.lineTo(ARENA_WIDTH, FLOOR_Y + 95);
  ctx.stroke();

  // Ring corner turnbuckle posts
  const drawPost = (x: number, color: string) => {
    ctx.fillStyle = '#1e1b4b';
    drawRoundedRect(ctx, x - 14, matTop - 165, 28, 178, 8);
    ctx.fill();
    ctx.fillStyle = color;
    drawRoundedRect(ctx, x - 11, matTop - 150, 22, 130, 6);
    ctx.fill();
    // Top cap (metallic plum-silver so it never glares behind text)
    ctx.fillStyle = '#3b2d66';
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, matTop - 165, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  };

  drawPost(RING_LEFT - 45, '#ec4899');
  drawPost(RING_RIGHT + 45, '#38bdf8');

  // 3 Neon boxing ring ropes (with dynamic bounce)
  const ropeOffsets = [matTop - 132, matTop - 88, matTop - 44];
  const ropeColors = ['#f472b6', '#a855f7', '#38bdf8'];
  for (let i = 0; i < ropeOffsets.length; i++) {
    const ry = ropeOffsets[i];
    const sag = Math.sin(time * 2 + i) * 1.5;
    const bounceOffset =
      Math.sin(time * 28) * (ropeBounceLeft * 12 + ropeBounceRight * 12);
    ctx.save();
    // Outer neon glow stroke (fast CPU path)
    ctx.strokeStyle = ropeColors[i];
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(RING_LEFT - 40, ry);
    ctx.quadraticCurveTo(ARENA_WIDTH * 0.5, ry + sag + bounceOffset, RING_RIGHT + 40, ry);
    ctx.stroke();

    // Crisp inner neon rope
    ctx.globalAlpha = 1;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(RING_LEFT - 40, ry);
    ctx.quadraticCurveTo(ARENA_WIDTH * 0.5, ry + sag + bounceOffset, RING_RIGHT + 40, ry);
    ctx.stroke();
    ctx.restore();
  }

  // Dramatic finisher screen flash
  if (finisherFlash > 0) {
    ctx.fillStyle = `rgba(244, 114, 182, ${Math.min(0.45, finisherFlash)})`;
    ctx.fillRect(0, 0, ARENA_WIDTH, ARENA_HEIGHT);
  }
}

function drawSpeechBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  accent: string,
): void {
  ctx.save();
  ctx.font = '700 15px "DM Sans", sans-serif';
  const paddingX = 14;
  const textWidth = ctx.measureText(text).width;
  const w = textWidth + paddingX * 2;
  const h = 34;
  const bx = Math.max(24, Math.min(ARENA_WIDTH - w - 24, x - w / 2));
  const by = Math.max(75, y);

  ctx.fillStyle = '#0f0a1f';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, bx, by, w, h, 10);
  ctx.fill();
  ctx.stroke();

  // Bubble pointer tail
  const tailX = Math.max(bx + 14, Math.min(bx + w - 14, x));
  ctx.beginPath();
  ctx.moveTo(tailX - 6, by + h - 1);
  ctx.lineTo(tailX, by + h + 9);
  ctx.lineTo(tailX + 6, by + h - 1);
  ctx.closePath();
  ctx.fillStyle = '#0f0a1f';
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, bx + w / 2, by + h / 2 + 1);
  ctx.restore();
}

function drawBoxingGlove(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  cuffColor: string,
  angle: number,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Cuff
  ctx.fillStyle = cuffColor;
  drawRoundedRect(ctx, -radius * 0.9, -radius * 0.52, radius * 0.65, radius * 1.04, 4);
  ctx.fill();

  // Main padded glove body
  ctx.fillStyle = color;
  ctx.strokeStyle = '#090514';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(radius * 0.25, 0, radius, radius * 0.82, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Thumb bulge
  ctx.beginPath();
  ctx.ellipse(radius * 0.05, radius * 0.56, radius * 0.44, radius * 0.3, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glossy arcade highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.beginPath();
  ctx.ellipse(radius * 0.35, -radius * 0.3, radius * 0.42, radius * 0.2, -0.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawRajani(ctx: CanvasRenderingContext2D, f: FighterState, time: number): void {
  ctx.save();

  // Shadow on ring floor
  const shadowScale = Math.max(0.55, 1 - (FLOOR_Y - f.y) / 360);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(f.x, FLOOR_Y + 8, 42 * shadowScale, 11 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  const progress = f.actionDuration > 0 ? Math.min(1, f.actionTimer / f.actionDuration) : 0;
  const idleBob = f.action === 'idle' ? Math.sin(time * 5.2) * 3 : 0;
  const walkBob =
    f.action === 'walk_forward' || f.action === 'walk_backward'
      ? Math.abs(Math.sin(f.walkCycle * 3.5)) * 6
      : 0;

  ctx.translate(f.x, f.y - walkBob + idleBob);
  ctx.scale(f.facing * f.squashX, f.squashY);

  if (f.action === 'ko_down') {
    ctx.translate(0, -24);
    ctx.rotate(-Math.PI * 0.45);
  }

  // Aura for special moves
  if (f.action === 'pink_thunder' || f.action === 'queens_wrath' || f.action === 'final_boss') {
    ctx.save();
    const auraColor = f.action === 'final_boss' ? 'rgba(250, 204, 21, 0.35)' : 'rgba(236, 72, 153, 0.35)';
    ctx.fillStyle = auraColor;
    ctx.beginPath();
    ctx.ellipse(0, -78, 62, 86, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const stride =
    f.action === 'walk_forward' || f.action === 'walk_backward'
      ? Math.sin(f.walkCycle * 3.5) * 16
      : 0;

  // Back leg & boot
  ctx.strokeStyle = '#f1c29b';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, -52);
  ctx.lineTo(-18 - stride, -12);
  ctx.stroke();

  // Back boot (black + pink stripe)
  ctx.fillStyle = '#111827';
  drawRoundedRect(ctx, -28 - stride, -16, 26, 16, 5);
  ctx.fill();
  ctx.fillStyle = '#ec4899';
  ctx.fillRect(-25 - stride, -11, 20, 4);

  // Front leg & boot
  ctx.strokeStyle = '#f5cfa8';
  ctx.beginPath();
  ctx.moveTo(12, -52);
  ctx.lineTo(18 + stride, -12);
  ctx.stroke();

  ctx.fillStyle = '#111827';
  drawRoundedRect(ctx, 8 + stride, -16, 28, 16, 5);
  ctx.fill();
  ctx.fillStyle = '#ec4899';
  ctx.fillRect(10 + stride, -11, 22, 4);

  // Boxing shorts (black with hot-pink waistband & trim)
  ctx.fillStyle = f.hitFlashTimer > 0 ? '#ffffff' : '#18181b';
  ctx.strokeStyle = '#090514';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, -24, -78, 48, 34, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ec4899';
  ctx.fillRect(-23, -78, 46, 9);

  // Torso (pink & black athletic top)
  const torsoTilt =
    f.action === 'heavy_punch' || f.action === 'queens_wrath'
      ? 0.18
      : f.action === 'block'
        ? -0.08
        : 0.05;
  ctx.save();
  ctx.translate(0, -76);
  ctx.rotate(torsoTilt);

  ctx.fillStyle = f.hitFlashTimer > 0 ? '#ffffff' : '#ec4899';
  ctx.strokeStyle = '#090514';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, -21, -46, 42, 46, 10);
  ctx.fill();
  ctx.stroke();

  // Stylish black racing stripe on top
  ctx.fillStyle = '#18181b';
  drawRoundedRect(ctx, -12, -45, 24, 44, 6);
  ctx.fill();
  ctx.fillStyle = '#f472b6';
  ctx.fillRect(-3, -44, 6, 42);

  // Flowing dark ponytail behind head
  const hairWave = Math.sin(time * 6) * 4;
  ctx.fillStyle = '#1e1b2e';
  ctx.beginPath();
  ctx.moveTo(-16, -68);
  ctx.quadraticCurveTo(-44, -76 + hairWave, -40, -40 + hairWave);
  ctx.quadraticCurveTo(-28, -46, -18, -56);
  ctx.closePath();
  ctx.fill();

  // Head
  ctx.fillStyle = f.hitFlashTimer > 0 ? '#ffffff' : '#f5cfa8';
  ctx.strokeStyle = '#090514';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(2, -68, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hair bangs + pink headband
  ctx.fillStyle = '#1e1b2e';
  ctx.beginPath();
  ctx.arc(0, -74, 21, Math.PI * 0.92, Math.PI * 2.05);
  ctx.fill();
  ctx.fillStyle = '#ec4899';
  drawRoundedRect(ctx, -19, -82, 42, 8, 4);
  ctx.fill();

  // Fierce cute eyes & confident expression
  ctx.fillStyle = '#090514';
  if (f.action === 'victory') {
    // Happy winking victory eyes + big confident grin
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(10, -68, 4, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-2, -68, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#991b1b';
    ctx.beginPath();
    ctx.arc(6, -59, 6, 0.1, Math.PI - 0.1);
    ctx.stroke();
  } else {
    // Fierce focused eyes
    ctx.beginPath();
    ctx.ellipse(11, -67, 3.2, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(-1, -67, 2.8, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Catchlights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(12, -68.5, 1.2, 0, Math.PI * 2);
    ctx.arc(0, -68.5, 1.1, 0, Math.PI * 2);
    ctx.fill();
    // Determined brows
    ctx.strokeStyle = '#1e1b2e';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-5, -74);
    ctx.lineTo(3, -72);
    ctx.moveTo(16, -74);
    ctx.lineTo(8, -72);
    ctx.stroke();
    // Confident smirk
    ctx.strokeStyle = '#9f1239';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(2, -57);
    ctx.quadraticCurveTo(8, -56, 12, -59);
    ctx.stroke();
  }

  // Arms & iconic Pink Boxing Gloves!
  let leadX = 32;
  let leadY = -32;
  let rearX = 14;
  let rearY = -24;

  if (f.action === 'victory') {
    const cheer = Math.sin(time * 8) * 6;
    leadX = 24;
    leadY = -88 + cheer;
    rearX = -22;
    rearY = -88 - cheer;
  } else if (f.action === 'block') {
    leadX = 22;
    leadY = -56;
    rearX = 12;
    rearY = -44;
  } else if (f.action === 'quick_punch') {
    const ext = Math.sin(progress * Math.PI);
    leadX = 30 + ext * 62;
    leadY = -36;
  } else if (f.action === 'heavy_punch') {
    const ext = Math.sin(progress * Math.PI);
    rearX = 14 + ext * 76;
    rearY = -40;
  } else if (f.action === 'pink_thunder') {
    // Rapid flurry afterimages
    for (let g = 0; g < 3; g++) {
      const flurryX = 48 + Math.sin(time * 42 + g * 2) * 44;
      const flurryY = -46 + Math.cos(time * 36 + g * 2) * 20;
      ctx.globalAlpha = 0.45;
      drawBoxingGlove(ctx, flurryX, flurryY, 16, '#f472b6', '#ffffff', 0);
    }
    ctx.globalAlpha = 1;
    leadX = 76;
    leadY = -38;
    rearX = 52;
    rearY = -26;
  } else if (f.action === 'queens_wrath') {
    const ext = Math.sin(progress * Math.PI);
    leadX = 36 + ext * 68;
    leadY = -32 - ext * 34;
  } else if (f.action === 'final_boss') {
    const ext = Math.sin(progress * Math.PI);
    leadX = 42 + ext * 88;
    leadY = -40 - ext * 16;
    rearX = 28 + ext * 64;
    rearY = -24;
  }

  // Rear arm & glove
  ctx.strokeStyle = '#f5cfa8';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-10, -36);
  ctx.lineTo(rearX - 10, rearY);
  ctx.stroke();
  drawBoxingGlove(ctx, rearX, rearY, 16, '#db2777', '#ffffff', 0);

  // Lead arm & glove
  ctx.strokeStyle = '#f5cfa8';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(12, -36);
  ctx.lineTo(leadX - 10, leadY);
  ctx.stroke();
  drawBoxingGlove(ctx, leadX, leadY, 18, '#ec4899', '#ffffff', 0);

  // Block energy shield arc
  if (f.action === 'block') {
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(14, -46, 46, -Math.PI * 0.42, Math.PI * 0.42);
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();

  if (f.speechText) {
    drawSpeechBubble(ctx, f.x, f.y - 208, f.speechText, '#ec4899');
  }
}

function drawOpponent(ctx: CanvasRenderingContext2D, f: FighterState, time: number): void {
  const profile = OPPONENTS[f.id as OpponentId];
  const isDK = f.id === 'dk';
  ctx.save();

  // Floor shadow
  const shadowScale = Math.max(0.55, 1 - (FLOOR_Y - f.y) / 360);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(f.x, FLOOR_Y + 8, 42 * shadowScale, 11 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  const nervousJitter = !isDK && f.action === 'idle' ? Math.sin(time * 24) * 2.2 : 0;
  const idleBob = f.action === 'idle' ? Math.sin(time * (isDK ? 3.5 : 6.2)) * 3.5 : 0;
  const stumbleWobble = f.action === 'stumble' ? Math.sin(time * 22) * 0.22 : 0;

  ctx.translate(f.x + nervousJitter, f.y + idleBob);
  ctx.scale(f.facing * f.squashX, f.squashY);
  ctx.rotate(stumbleWobble);

  if (f.action === 'ko_down') {
    ctx.translate(0, -22);
    ctx.rotate(-Math.PI * 0.48);
  }

  const progress = f.actionDuration > 0 ? Math.min(1, f.actionTimer / f.actionDuration) : 0;
  const stride =
    f.action === 'walk_forward' || f.action === 'walk_backward'
      ? Math.sin(f.walkCycle * 3.2) * 14
      : 0;

  // Legs
  ctx.strokeStyle = '#eec29c';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, -52);
  ctx.lineTo(-16 - stride, -12);
  ctx.moveTo(12, -52);
  ctx.lineTo(16 + stride, -12);
  ctx.stroke();

  // Shoes
  ctx.fillStyle = '#0f172a';
  drawRoundedRect(ctx, -26 - stride, -16, 25, 16, 5);
  ctx.fill();
  drawRoundedRect(ctx, 6 + stride, -16, 25, 16, 5);
  ctx.fill();

  // Goofy baggy boxing shorts
  ctx.fillStyle = f.hitFlashTimer > 0 ? '#ffffff' : profile.primaryColor;
  ctx.strokeStyle = '#090514';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, -26, -80, 52, 36, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = profile.accentColor;
  ctx.fillRect(-25, -80, 50, 9);

  // Torso (slightly slouched goofy posture)
  ctx.save();
  ctx.translate(0, -78);
  ctx.rotate(f.action === 'hit_stun' ? -0.2 : 0.04);

  ctx.fillStyle = f.hitFlashTimer > 0 ? '#ffffff' : '#f1c7a4';
  ctx.strokeStyle = '#090514';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, -22, -46, 44, 46, 12);
  ctx.fill();
  ctx.stroke();

  // Singlet / tank stripe for funny arcade look
  ctx.fillStyle = f.hitFlashTimer > 0 ? '#ffffff' : '#1e1b4b';
  drawRoundedRect(ctx, -16, -45, 32, 38, 6);
  ctx.fill();
  ctx.fillStyle = profile.accentColor;
  ctx.fillRect(-10, -30, 20, 6);

  // Head
  ctx.fillStyle = f.hitFlashTimer > 0 ? '#ffffff' : '#f3caa6';
  ctx.strokeStyle = '#090514';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, -68, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Funny cartoon hair & accessories
  ctx.fillStyle = isDK ? '#27272a' : '#3f2e21';
  if (isDK) {
    // Spiky goofy hair + crooked headband
    ctx.beginPath();
    ctx.moveTo(-20, -78);
    ctx.lineTo(-14, -95);
    ctx.lineTo(-3, -86);
    ctx.lineTo(5, -96);
    ctx.lineTo(14, -85);
    ctx.lineTo(22, -78);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.rotate(-0.14);
    ctx.fillStyle = '#a855f7';
    drawRoundedRect(ctx, -20, -80, 42, 7, 3);
    ctx.fill();
    ctx.restore();
  } else {
    // Tousled floppy hair for SK
    ctx.beginPath();
    ctx.arc(-2, -77, 21, Math.PI * 0.9, Math.PI * 2.1);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    drawRoundedRect(ctx, -18, -81, 38, 6, 3);
    ctx.fill();
  }

  // Facial expressions (confused spirals, nervous wide eyes, or KO dizzy)
  if (f.action === 'confused' || f.action === 'ko_down') {
    ctx.strokeStyle = '#090514';
    ctx.lineWidth = 2;
    // Spiral X eyes
    for (const ex of [-4, 10]) {
      ctx.beginPath();
      ctx.moveTo(ex - 4, -71);
      ctx.lineTo(ex + 4, -63);
      ctx.moveTo(ex + 4, -71);
      ctx.lineTo(ex - 4, -63);
      ctx.stroke();
    }
    // Wavy goofy mouth
    ctx.beginPath();
    ctx.arc(4, -57, 5, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Big goofy / anxious white eyes
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#090514';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(-2, -68, 5, 0, Math.PI * 2);
    ctx.arc(10, -68, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pupils
    ctx.fillStyle = '#090514';
    const pupilShift = isDK ? 1 : Math.sin(time * 12) * 1.5;
    ctx.beginPath();
    ctx.arc(-1 + pupilShift, -68, 2.2, 0, Math.PI * 2);
    ctx.arc(11 + pupilShift, -68, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Goofy / worried eyebrows
    ctx.strokeStyle = '#1e1b2e';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-7, -75);
    ctx.lineTo(2, isDK ? -73 : -77);
    ctx.moveTo(15, -75);
    ctx.lineTo(7, isDK ? -73 : -77);
    ctx.stroke();

    // Mouth
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (f.action === 'hit_stun' || f.action === 'stumble') {
      ctx.ellipse(5, -56, 5, 4, 0, 0, Math.PI * 2);
    } else {
      ctx.moveTo(0, -56);
      ctx.quadraticCurveTo(6, isDK ? -53 : -59, 12, -56);
    }
    ctx.stroke();
  }

  // Telegraph ring when winding up an attack
  if ((f.action === 'quick_punch' || f.action === 'heavy_punch') && progress < 0.42) {
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(20, -34, 24 + Math.sin(time * 30) * 4, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Arms & gloves
  let leadX = 28;
  let leadY = -28;
  let rearX = 10;
  let rearY = -22;

  if (f.action === 'quick_punch' || f.action === 'heavy_punch') {
    if (progress < 0.42) {
      // Big goofy windup pull-back
      leadX = -12;
      leadY = -36;
    } else {
      const ext = Math.sin(((progress - 0.42) / 0.58) * Math.PI);
      leadX = 24 + ext * 56;
      leadY = -34;
    }
  } else if (f.action === 'block') {
    leadX = 20;
    leadY = -52;
    rearX = 12;
    rearY = -42;
  }

  ctx.strokeStyle = '#eec29c';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-10, -36);
  ctx.lineTo(rearX - 8, rearY);
  ctx.stroke();
  drawBoxingGlove(ctx, rearX, rearY, 15, profile.glovesColor, '#f8fafc', 0);

  ctx.strokeStyle = '#eec29c';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(10, -36);
  ctx.lineTo(leadX - 8, leadY);
  ctx.stroke();
  drawBoxingGlove(ctx, leadX, leadY, 16, profile.glovesColor, '#f8fafc', 0);

  // Orbiting dizzy stars when confused or KO
  if (f.action === 'confused' || f.action === 'ko_down') {
    for (let s = 0; s < 3; s++) {
      const ang = time * 5 + (s * Math.PI * 2) / 3;
      const sx = Math.cos(ang) * 26;
      const sy = -96 + Math.sin(ang) * 7;
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(sx, sy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
  ctx.restore();

  if (f.speechText) {
    drawSpeechBubble(ctx, f.x, f.y - 208, f.speechText, profile.accentColor);
  }
}

function drawParticlesAndEffects(ctx: CanvasRenderingContext2D, state: MatchState): void {
  // Lightning arcs
  for (let i = 0; i < state.lightningArcs.length; i++) {
    const arc = state.lightningArcs[i];
    if (!arc.active) continue;
    const alpha = Math.max(0, arc.life / arc.maxLife);
    ctx.save();
    ctx.strokeStyle = arc.color;
    ctx.globalAlpha = alpha * 0.35;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(arc.x1, arc.y1);
    const segments = 5;
    for (let s = 1; s < segments; s++) {
      const t = s / segments;
      const mx = arc.x1 + (arc.x2 - arc.x1) * t + ((s % 2 === 0 ? 1 : -1) * 22);
      const my = arc.y1 + (arc.y2 - arc.y1) * t + ((s % 2 === 0 ? -1 : 1) * 18);
      ctx.lineTo(mx, my);
    }
    ctx.lineTo(arc.x2, arc.y2);
    ctx.stroke();

    ctx.globalAlpha = alpha;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.restore();
  }

  // Particles
  for (let i = 0; i < state.particles.length; i++) {
    const pt = state.particles[i];
    if (!pt.active) continue;
    const alpha = Math.max(0, pt.life / pt.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pt.color;
    ctx.translate(pt.x, pt.y);
    if (pt.shape === 'star') {
      ctx.beginPath();
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2;
        ctx.lineTo(Math.cos(a) * pt.size * 1.4, Math.sin(a) * pt.size * 1.4);
        ctx.lineTo(Math.cos(a + Math.PI / 4) * pt.size * 0.5, Math.sin(a + Math.PI / 4) * pt.size * 0.5);
      }
      ctx.closePath();
      ctx.fill();
    } else if (pt.shape === 'sweat') {
      ctx.beginPath();
      ctx.ellipse(0, 0, pt.size * 0.55, pt.size, 0.3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Floating damage numbers
  for (let i = 0; i < state.floatingNumbers.length; i++) {
    const fn = state.floatingNumbers[i];
    if (!fn.active) continue;
    const alpha = Math.min(1, (fn.life / fn.maxLife) * 1.4);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `800 ${Math.round(24 * fn.scale)}px "Bricolage Grotesque", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#090514';
    ctx.strokeText(fn.text, fn.x, fn.y);
    ctx.fillStyle = fn.color;
    ctx.fillText(fn.text, fn.x, fn.y);
    ctx.restore();
  }
}

export function renderMatchFrame(
  ctx: CanvasRenderingContext2D,
  state: MatchState,
  time: number,
): void {
  ctx.save();

  // Decaying trauma*trauma camera shake
  if (state.shakeTrauma > 0) {
    const mag = state.shakeTrauma * state.shakeTrauma * 16;
    const sx = Math.sin(time * 61) * mag;
    const sy = Math.cos(time * 73) * mag;
    ctx.translate(sx, sy);
  }

  drawArenaBackdrop(
    ctx,
    time,
    state.ropeBounceLeft,
    state.ropeBounceRight,
    state.finisherFlashTimer,
  );

  drawOpponent(ctx, state.opponent, time);
  drawRajani(ctx, state.player, time);
  drawParticlesAndEffects(ctx, state);

  ctx.restore();
}

export function renderTitleShowcaseFrame(
  ctx: CanvasRenderingContext2D,
  showcaseFighter: FighterState,
  time: number,
): void {
  drawArenaBackdrop(ctx, time, 0, 0, 0);

  // Floating decorative boxing gloves in the upper negative space
  for (let i = 0; i < 4; i++) {
    const gx = 160 + i * 310 + Math.sin(time * 1.1 + i) * 20;
    const gy = 140 + (i % 2) * 55 + Math.cos(time * 1.6 + i * 1.7) * 14;
    ctx.save();
    ctx.globalAlpha = 0.28;
    drawBoxingGlove(ctx, gx, gy, 22, i % 2 === 0 ? '#ec4899' : '#38bdf8', '#ffffff', Math.sin(time + i) * 0.25);
    ctx.restore();
  }

  // Rajani standing confidently on the right-center showcase spot
  showcaseFighter.x = 930;
  showcaseFighter.y = FLOOR_Y;
  showcaseFighter.facing = -1;
  showcaseFighter.action = 'idle';
  drawRajani(ctx, showcaseFighter, time);
}
