'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';

/**
 * Titanfall 2 — Arcade (Canvas + WebAudio)
 * - WASD / Arrow keys: Move
 * - Space / Touch: Fire
 * - P: Pause
 * - R: Restart
 * - Enter: Pause/Resume (or restart on Game Over)
 */

type Vec = { x: number; y: number };
type Player = { pos: Vec; vel: Vec; speed: number; radius: number; hp: number; fireCd: number };
type Bullet = { pos: Vec; vel: Vec; radius: number; friendly: boolean; alive: boolean };
type Enemy = { pos: Vec; vel: Vec; radius: number; hp: number; fireCd: number; alive: boolean };
type Particle = { pos: Vec; vel: Vec; life: number; color: string };

const VIRTUAL_W = 800;
const VIRTUAL_H = 500;

/* --------------------------- Procedural sound engine --------------------------- */

class Sound {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private limiter: DynamicsCompressorNode | null = null;
  private ready = false;

  private create() {
    if (this.ready) return;
    const Ctx = (window.AudioContext || (window as any).webkitAudioContext) as any;
    if (!Ctx) return;
    this.ctx = new Ctx();
    this.limiter = this.ctx.createDynamicsCompressor();
    this.limiter.threshold.value = -10;
    this.limiter.knee.value = 18;
    this.limiter.ratio.value = 12;
    this.limiter.attack.value = 0.003;
    this.limiter.release.value = 0.15;

    this.master = this.ctx.createGain();
    this.master.gain.value = 0.6;
    this.master.connect(this.limiter);
    this.limiter.connect(this.ctx.destination);
    this.ready = true;
  }

  async resume() {
    this.create();
    if (this.ctx && this.ctx.state !== 'running') {
      try { await this.ctx.resume(); } catch {}
    }
  }

  setVolume(v: number) {
    if (!this.ready || !this.master) return;
    this.master.gain.value = Math.max(0, Math.min(1, v));
  }

  private env(
    node: AudioParam,
    t0: number,
    a: number,
    d: number,
    s: number,
    r: number,
    peak: number = 1,
    sustain: number = 0.2
  ) {
    node.cancelScheduledValues(t0);
    node.setValueAtTime(0.0001, t0);
    node.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + a);
    node.exponentialRampToValueAtTime(Math.max(0.0002, sustain), t0 + a + d);
    node.exponentialRampToValueAtTime(0.0001, t0 + a + d + s + r);
  }

  private osc(
    type: OscillatorType,
    freq: number,
    t: number,
    duration: number,
    options?: (o: OscillatorNode) => void
  ) {
    if (!this.ctx || !this.master) return;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (options) options(o);
    o.connect(g);
    g.connect(this.master);
    o.start(t);
    o.stop(t + duration);
    return { o, g };
  }

  private noise(t: number, duration: number, color: 'white' | 'pink' = 'white') {
    if (!this.ctx || !this.master) return;
    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(duration * sampleRate);
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    let pink = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      pink = 0.98 * pink + 0.02 * white;
      data[i] = color === 'white' ? white : pink;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const g = this.ctx.createGain();
    src.connect(g);
    g.connect(this.master);
    src.start(t);
    src.stop(t + duration);
    return { src, g };
  }

  // Sound: player shoot (short chirp + click)
  shoot() {
    if (!this.ready || !this.ctx) return;
    const t = this.ctx.currentTime;
    // Click transient
    const click = this.noise(t, 0.035, 'white');
    if (click) {
      click.g.gain.setValueAtTime(0.0001, t);
      click.g.gain.exponentialRampToValueAtTime(0.2, t + 0.005);
      click.g.gain.exponentialRampToValueAtTime(0.0001, t + 0.035);
    }
    // Chirp
    const n = this.osc('square', 880, t, 0.12, (o) => {
      o.frequency.exponentialRampToValueAtTime(520, t + 0.12);
    });
    if (n) {
      this.env(n.g.gain, t, 0.002, 0.03, 0.02, 0.05, 0.35, 0.08);
    }
  }

  // Sound: enemy explosion (noisy thump + descending sine)
  explosion() {
    if (!this.ready || !this.ctx) return;
    const t = this.ctx.currentTime;
    const nn = this.noise(t, 0.6, 'pink');
    if (nn) {
      this.env(nn.g.gain, t, 0.001, 0.05, 0.1, 0.4, 1.0, 0.15);
    }
    const bass = this.osc('sine', 180, t, 0.5, (o) => {
      o.frequency.exponentialRampToValueAtTime(60, t + 0.5);
    });
    if (bass) {
      this.env(bass.g.gain, t, 0.001, 0.08, 0.1, 0.3, 0.8, 0.2);
    }
  }

  // Sound: player hit (short, dissonant blip)
  hit() {
    if (!this.ready || !this.ctx) return;
    const t = this.ctx.currentTime;
    const a = this.osc('triangle', 420, t, 0.18, (o) => {
      o.frequency.linearRampToValueAtTime(360, t + 0.18);
    });
    if (a) this.env(a.g.gain, t, 0.001, 0.03, 0.05, 0.09, 0.6, 0.2);
  }

  // Sound: UI click
  ui() {
    if (!this.ready || !this.ctx) return;
    const t = this.ctx.currentTime;
    const u = this.osc('square', 680, t, 0.08, (o) => {
      o.frequency.linearRampToValueAtTime(720, t + 0.04);
    });
    if (u) this.env(u.g.gain, t, 0.001, 0.02, 0.02, 0.03, 0.2, 0.12);
  }
}

/* ---------------------------------- Page ---------------------------------- */

export default function TitanfallArcadePage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [running, setRunning] = useState(true);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [paused, setPaused] = useState(false);
  const [soundOn, setSoundOn] = useState(false);

  const input = useRef({
    up: false,
    down: false,
    left: false,
    right: false,
    fire: false,
    pointer: { active: false, x: 0, y: 0 },
  });

  const rng = useMemo(() => {
    let seed = Date.now() & 0xffffffff;
    return () => {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }, []);

  const S = useRef(new Sound());

  const playerRef = useRef<Player>({
    pos: { x: VIRTUAL_W * 0.2, y: VIRTUAL_H * 0.5 },
    vel: { x: 0, y: 0 },
    speed: 300,
    radius: 16,
    hp: 100,
    fireCd: 0,
  });

  // Simple object pools
  const bulletsRef = useRef<Bullet[]>([]);
  const enemiesRef = useRef<Enemy[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const spawnTimer = useRef(0);
  const difficulty = useRef(1);
  const lastTime = useRef<number | null>(null);
  const animationId = useRef<number | null>(null);

  useEffect(() => {
    const hs = localStorage.getItem('titanfall_arcade_hs');
    if (hs) setHighScore(parseInt(hs, 10) || 0);
  }, []);

  useEffect(() => {
    const c = canvasRef.current;
    const container = containerRef.current;
    if (!c || !container) return;

    const ctx = c.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const parentW = container.clientWidth;
      const parentH = container.clientHeight;
      const scale = Math.min(parentW / VIRTUAL_W, parentH / VIRTUAL_H);
      const cssW = Math.floor(VIRTUAL_W * scale);
      const cssH = Math.floor(VIRTUAL_H * scale);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.floor(cssW * dpr);
      c.height = Math.floor(cssH * dpr);
      c.style.width = `${cssW}px`;
      c.style.height = `${cssH}px`;
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    window.addEventListener('resize', resize);

    const ensureSound = async () => {
      await S.current.resume();
      setSoundOn(true);
    };

    const onKey = (e: KeyboardEvent) => {
      const on = e.type === 'keydown';
      if (on) ensureSound();
      if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') input.current.up = on;
      if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') input.current.down = on;
      if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') input.current.left = on;
      if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') input.current.right = on;
      if (e.key === ' ' || e.key === 'Spacebar') input.current.fire = on;
      if (on && (e.key === 'p' || e.key === 'P')) { setPaused(p => !p); S.current.ui(); }
      if (on && (e.key === 'r' || e.key === 'R')) { resetGame(); S.current.ui(); }
      if (on && (e.key === 'Enter' || e.key === 'NumpadEnter')) {
        if (gameOver) { resetGame(); S.current.ui(); }
        else { setPaused(p => !p); S.current.ui(); }
      }
      if ([' ', 'Spacebar', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault();
    };

    const pointerDown = async (e: PointerEvent) => {
      await ensureSound();
      const rect = c.getBoundingClientRect();
      input.current.pointer.active = true;
      input.current.pointer.x = ((e.clientX - rect.left) / rect.width) * VIRTUAL_W;
      input.current.pointer.y = ((e.clientY - rect.top) / rect.height) * VIRTUAL_H;
      input.current.fire = true;
    };
    const pointerMove = (e: PointerEvent) => {
      if (!input.current.pointer.active) return;
      const rect = c.getBoundingClientRect();
      input.current.pointer.x = ((e.clientX - rect.left) / rect.width) * VIRTUAL_W;
      input.current.pointer.y = ((e.clientY - rect.top) / rect.height) * VIRTUAL_H;
    };
    const pointerUp = () => {
      input.current.pointer.active = false;
      input.current.fire = false;
    };

    window.addEventListener('keydown', onKey, { passive: false });
    window.addEventListener('keyup', onKey, { passive: false });
    c.addEventListener('pointerdown', pointerDown);
    window.addEventListener('pointermove', pointerMove);
    window.addEventListener('pointerup', pointerUp);

    const loop = (t: number) => {
      if (!running) return;
      if (lastTime.current == null) lastTime.current = t;
      const dt = Math.min(0.033, (t - lastTime.current) / 1000);
      lastTime.current = t;
      if (!paused && !gameOver) update(dt);
      render(ctx);
      animationId.current = requestAnimationFrame(loop);
    };
    animationId.current = requestAnimationFrame(loop);

    return () => {
      if (animationId.current) cancelAnimationFrame(animationId.current);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
      c.removeEventListener('pointerdown', pointerDown);
      window.removeEventListener('pointermove', pointerMove);
      window.removeEventListener('pointerup', pointerUp);
      ro.disconnect();
      window.removeEventListener('resize', resize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, paused, gameOver]);

  const resetGame = () => {
    playerRef.current = {
      pos: { x: VIRTUAL_W * 0.2, y: VIRTUAL_H * 0.5 },
      vel: { x: 0, y: 0 },
      speed: 300,
      radius: 16,
      hp: 100,
      fireCd: 0,
    };
    bulletsRef.current = [];
    enemiesRef.current = [];
    particlesRef.current = [];
    spawnTimer.current = 0;
    difficulty.current = 1;
    lastTime.current = null;
    setScore(0);
    setGameOver(false);
    setPaused(false);
    setRunning(true);
  };

  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

  const spawnEnemy = () => {
    const speed = 60 + rng() * (80 + difficulty.current * 10);
    const y = 40 + rng() * (VIRTUAL_H - 80);
    const e: Enemy = {
      pos: { x: VIRTUAL_W + 30, y },
      vel: { x: -speed, y: (rng() - 0.5) * 40 },
      radius: 18 + rng() * 10,
      hp: 20 + Math.floor(difficulty.current * 5 + rng() * 10),
      fireCd: 1.5 + rng() * 1.5,
      alive: true,
    };
    enemiesRef.current.push(e);
  };

  const fireBullet = (from: Vec, dir: Vec, friendly: boolean) => {
    const n = Math.hypot(dir.x, dir.y) || 1;
    const speed = friendly ? 520 : 260;
    const b: Bullet = {
      pos: { x: from.x, y: from.y },
      vel: { x: (dir.x / n) * speed, y: (dir.y / n) * speed },
      radius: friendly ? 4 : 5,
      friendly,
      alive: true,
    };
    bulletsRef.current.push(b);
  };

  const explode = (at: Vec, color = '#ff9f1c', amount = 14) => {
    for (let i = 0; i < amount; i++) {
      const a = rng() * Math.PI * 2;
      const s = 50 + rng() * 160;
      particlesRef.current.push({
        pos: { x: at.x, y: at.y },
        vel: { x: Math.cos(a) * s, y: Math.sin(a) * s },
        life: 0.6 + rng() * 0.4,
        color,
      });
    }
  };

  const update = (dt: number) => {
    const p = playerRef.current;

    // Input to velocity
    const ax = (input.current.right ? 1 : 0) - (input.current.left ? 1 : 0);
    const ay = (input.current.down ? 1 : 0) - (input.current.up ? 1 : 0);

    if (input.current.pointer.active) {
      const dx = input.current.pointer.x - p.pos.x;
      const dy = input.current.pointer.y - p.pos.y;
      const d = Math.hypot(dx, dy);
      if (d > 2) {
        p.vel.x = (dx / d) * p.speed;
        p.vel.y = (dy / d) * p.speed;
      } else {
        p.vel.x = 0; p.vel.y = 0;
      }
    } else {
      const len = Math.hypot(ax, ay);
      const nx = len ? ax / len : 0;
      const ny = len ? ay / len : 0;
      p.vel.x = nx * p.speed;
      p.vel.y = ny * p.speed;
    }

    // Move player
    p.pos.x += p.vel.x * dt;
    p.pos.y += p.vel.y * dt;
    p.pos.x = clamp(p.pos.x, p.radius + 6, VIRTUAL_W * 0.9);
    p.pos.y = clamp(p.pos.y, p.radius + 6, VIRTUAL_H - p.radius - 6);

    // Player firing
    p.fireCd -= dt;
    if (input.current.fire && p.fireCd <= 0) {
      const dirs = [-0.12, 0, 0.12];
      for (const off of dirs) {
        fireBullet({ x: p.pos.x + 18, y: p.pos.y }, { x: Math.cos(off + 0), y: Math.sin(off) }, true);
      }
      p.fireCd = 0.16;
      S.current.shoot();
    }

    // Spawn enemies with scaling difficulty
    spawnTimer.current -= dt;
    if (spawnTimer.current <= 0) {
      spawnEnemy();
      const base = 1.0 - Math.min(0.65, difficulty.current * 0.03);
      spawnTimer.current = base + rng() * 0.3;
    }
    difficulty.current += dt * 0.25;

    // Enemies
    const enemies = enemiesRef.current;
    for (const e of enemies) {
      if (!e.alive) continue;
      e.pos.x += e.vel.x * dt;
      e.pos.y += e.vel.y * dt;
      if (e.pos.y < 30 || e.pos.y > VIRTUAL_H - 30) e.vel.y *= -1;

      // Enemy fire toward player
      e.fireCd -= dt;
      if (e.fireCd <= 0 && Math.random() < 0.8) {
        const dir = { x: playerRef.current.pos.x - e.pos.x, y: playerRef.current.pos.y - e.pos.y };
        fireBullet({ x: e.pos.x - e.radius, y: e.pos.y }, dir, false);
      }
      if (e.fireCd <= 0) e.fireCd = 1.5 + Math.random() * 1.2;

      if (e.pos.x < -60) e.alive = false;
    }

    // Bullets
    const bullets = bulletsRef.current;
    for (const b of bullets) {
      if (!b.alive) continue;
      b.pos.x += b.vel.x * dt;
      b.pos.y += b.vel.y * dt;
      if (b.pos.x < -20 || b.pos.x > VIRTUAL_W + 20 || b.pos.y < -20 || b.pos.y > VIRTUAL_H + 20) {
        b.alive = false;
      }
    }

    // Collisions: bullets vs enemies
    for (const b of bullets) {
      if (!b.alive || !b.friendly) continue;
      for (const e of enemies) {
        if (!e.alive) continue;
        const dx = b.pos.x - e.pos.x;
        const dy = b.pos.y - e.pos.y;
        const r = b.radius + e.radius;
        if (dx * dx + dy * dy <= r * r) {
          b.alive = false;
          e.hp -= 20;
          explode(b.pos, '#ffd166', 6);
          if (e.hp <= 0) {
            e.alive = false;
            explode(e.pos, '#ef476f', 22);
            S.current.explosion();
            setScore(s => s + 50 + Math.floor(difficulty.current * 5));
          } else {
            setScore(s => s + 8);
          }
          break;
        }
      }
    }

    // Collisions: enemy bullets vs player
    for (const b of bullets) {
      if (!b.alive || b.friendly) continue;
      const dx = b.pos.x - p.pos.x;
      const dy = b.pos.y - p.pos.y;
      const r = b.radius + p.radius;
      if (dx * dx + dy * dy <= r * r) {
        b.alive = false;
        p.hp -= 10;
        explode(b.pos, '#00d4ff', 8);
        S.current.hit();
        if (p.hp <= 0) {
          explode(p.pos, '#ffffff', 40);
          S.current.explosion();
          setGameOver(true);
          setPaused(false);
          setHighScore(prev => {
            const best = Math.max(prev, score);
            if (best > prev) localStorage.setItem('titanfall_arcade_hs', String(best));
            return best;
          });
        }
      }
    }

    // Collisions: enemies vs player
    for (const e of enemies) {
      if (!e.alive) continue;
      const dx = e.pos.x - p.pos.x;
      const dy = e.pos.y - p.pos.y;
      const r = e.radius + p.radius;
      if (dx * dx + dy * dy <= r * r) {
        e.alive = false;
        p.hp -= 25;
        explode(e.pos, '#ff006e', 24);
        S.current.hit();
        if (p.hp <= 0) {
          explode(p.pos, '#ffffff', 40);
          S.current.explosion();
          setGameOver(true);
          setPaused(false);
          setHighScore(prev => {
            const best = Math.max(prev, score);
            if (best > prev) localStorage.setItem('titanfall_arcade_hs', String(best));
            return best;
          });
        }
      }
    }

    // Particles
    const parts = particlesRef.current;
    for (const pa of parts) {
      pa.pos.x += pa.vel.x * dt;
      pa.pos.y += pa.vel.y * dt;
      pa.vel.x *= 0.98;
      pa.vel.y *= 0.98;
      pa.life -= dt;
    }

    // Clean
    bulletsRef.current = bullets.filter(b => b.alive);
    enemiesRef.current = enemies.filter(e => e.alive);
    particlesRef.current = parts.filter(p => p.life > 0);
  };

  const render = (ctx: CanvasRenderingContext2D) => {
    // Background
    const grd = ctx.createLinearGradient(0, 0, 0, VIRTUAL_H);
    grd.addColorStop(0, '#0f1117');
    grd.addColorStop(1, '#161a22');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);

    // Subtle starfield
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = '#8fbaff';
    for (let i = 0; i < 40; i++) {
      const x = (i * 179 % VIRTUAL_W) + ((Date.now() * 0.02 + i * 37) % VIRTUAL_W) * -0.02;
      const y = (i * 83 % VIRTUAL_H);
      ctx.fillRect((x + VIRTUAL_W) % VIRTUAL_W, y, 2, 2);
    }
    ctx.globalAlpha = 1;

    // Parallax lines
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const t = Date.now() * 0.002;
    for (let x = 100; x < VIRTUAL_W; x += 120) {
      const off = (t * 60 + x) % 60;
      ctx.moveTo(x - off, 0);
      ctx.lineTo(x - off, VIRTUAL_H);
    }
    ctx.stroke();

    // Entities
    const p = playerRef.current;

    // Player
    if (!gameOver) {
      ctx.shadowColor = '#2a66ff';
      ctx.shadowBlur = 20;
      ctx.fillStyle = '#2a66ff';
      roundRect(ctx, p.pos.x - 18, p.pos.y - 8, 36, 16, 6, true, false);
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#8ec9ff';
      ctx.beginPath();
      ctx.arc(p.pos.x, p.pos.y, p.radius * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Enemies
    for (const e of enemiesRef.current) {
      ctx.save();
      ctx.translate(e.pos.x, e.pos.y);
      ctx.rotate(Math.atan2(e.vel.y, e.vel.x));
      ctx.fillStyle = '#ff4d6d';
      roundRect(ctx, -e.radius, -e.radius * 0.6, e.radius * 2, e.radius * 1.2, 6, true, false);
      ctx.restore();
      // health bar
      const w = e.radius * 2;
      const hpRatio = Math.max(0, Math.min(1, e.hp / 50));
      ctx.fillStyle = '#2b2f3a';
      ctx.fillRect(e.pos.x - w / 2, e.pos.y - e.radius - 8, w, 4);
      ctx.fillStyle = '#ff9f1c';
      ctx.fillRect(e.pos.x - w / 2, e.pos.y - e.radius - 8, w * hpRatio, 4);
    }

    // Bullets
    ctx.beginPath();
    for (const b of bulletsRef.current) {
      ctx.fillStyle = b.friendly ? '#80ffdb' : '#ffd166';
      ctx.moveTo(b.pos.x, b.pos.y);
      ctx.arc(b.pos.x, b.pos.y, b.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Particles
    for (const pa of particlesRef.current) {
      ctx.globalAlpha = Math.max(0, Math.min(1, pa.life));
      ctx.fillStyle = pa.color;
      ctx.fillRect(pa.pos.x, pa.pos.y, 2.5, 2.5);
    }
    ctx.globalAlpha = 1;

    // HUD
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(10, 10, 240, 80);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.strokeRect(10, 10, 240, 80);
    ctx.fillStyle = '#c9d2dc';
    ctx.font = '14px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('Titanfall 2 — Arcade', 18, 28);
    ctx.fillText(`Score: ${score}`, 18, 46);
    ctx.fillText(`HP: ${Math.max(0, playerRef.current.hp)}`, 18, 64);
    ctx.fillText(`Sound: ${soundOn ? 'On' : 'Off'}`, 18, 82);

    // Help
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(VIRTUAL_W - 260, 10, 250, 64);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.strokeRect(VIRTUAL_W - 260, 10, 250, 64);
    ctx.fillStyle = '#c9d2dc';
    ctx.fillText('WASD/Arrows: Move', VIRTUAL_W - 252, 28);
    ctx.fillText('Space/Touch: Fire', VIRTUAL_W - 252, 46);
    ctx.fillText('P: Pause, R: Restart', VIRTUAL_W - 252, 64);

    // Overlays
    if (paused) {
      overlayText(ctx, 'Paused', 'Press P or Enter to resume', '#9aa4b2');
    }
    if (gameOver) {
      overlayText(ctx, 'Game Over', `Score: ${score} — High Score: ${Math.max(highScore, score)}`, '#ff9f1c');
      smallText(ctx, 'Press R to Restart', VIRTUAL_W / 2, VIRTUAL_H / 2 + 64, '#c9d2dc');
    }
  };

  const overlayText = (ctx: CanvasRenderingContext2D, title: string, subtitle: string, color: string) => {
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(0, VIRTUAL_H / 2 - 80, VIRTUAL_W, 160);
    ctx.textAlign = 'center';
    ctx.fillStyle = color;
    ctx.font = 'bold 32px system-ui, -apple-system, Segoe UI, Roboto';
    ctx.fillText(title, VIRTUAL_W / 2, VIRTUAL_H / 2 - 8);
    ctx.fillStyle = '#c9d2dc';
    ctx.font = '16px system-ui, -apple-system, Segoe UI, Roboto';
    ctx.fillText(subtitle, VIRTUAL_W / 2, VIRTUAL_H / 2 + 22);
    ctx.textAlign = 'left';
  };

  const smallText = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string) => {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = color;
    ctx.font = '14px system-ui, -apple-system, Segoe UI, Roboto';
    ctx.fillText(text, x, y);
    ctx.restore();
  };

  const roundRect = (
    ctx: CanvasRenderingContext2D,
    x: number, y: number, w: number, h: number, r: number,
    fill: boolean, stroke: boolean
  ) => {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
    if (fill) ctx.fill();
    if (stroke) ctx.stroke();
  };

  return (
    <div ref={containerRef} style={containerStyle}>
      <canvas ref={canvasRef} />
      <div style={overlayStyle}>
        <div style={topBarStyle}>
          <span style={brandStyle}>Titanfall 2 — Arcade</span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              style={btnStyle}
              onClick={async () => {
                await S.current.resume();
                setSoundOn(true);
                S.current.ui();
              }}
            >
              {soundOn ? 'Sound On' : 'Enable Sound'}
            </button>
            <button
              style={btnStyle}
              onClick={() => { setPaused(p => !p); S.current.ui(); }}
            >
              {paused ? 'Resume' : 'Pause'}
            </button>
            <button
              style={btnStyle}
              onClick={() => { resetGame(); S.current.ui(); }}
            >
              Restart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ Inline styles ------------------------------ */

const containerStyle: React.CSSProperties = {
  position: 'relative',
  width: '100%',
  height: '100vh',
  background: 'radial-gradient(1200px 600px at 20% 10%, #1a1d24 0%, #0f1117 60%)',
  display: 'grid',
  placeItems: 'center',
  overflow: 'hidden',
};

const overlayStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  pointerEvents: 'none',
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'center',
};

const topBarStyle: React.CSSProperties = {
  marginTop: 12,
  width: 'min(1100px, 96%)',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  pointerEvents: 'auto',
};

const brandStyle: React.CSSProperties = {
  color: '#c9d2dc',
  fontWeight: 700,
  letterSpacing: 0.3,
};

const btnStyle: React.CSSProperties = {
  appearance: 'none',
  border: '1px solid rgba(255,255,255,0.2)',
  background: 'linear-gradient(180deg,#2a66ff,#1f4fd1)',
  color: '#fff',
  borderRadius: 999,
  padding: '8px 14px',
  fontWeight: 700,
  cursor: 'pointer',
};
