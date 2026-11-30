'use client';

import { useEffect, useRef, useCallback } from 'react';
import { CELL, GRAVITY, isBarrierOpen, isLaserActive } from './gravityShiftEngine';

export default function GravityShiftRenderer({ levelState, gravityDir, isFlashing, reducedMotion = false }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const frameRef = useRef(0);
  const visualPosRef = useRef({
    levelId: null,
    playerRow: 0,
    playerCol: 0,
    blocks: [],
  });

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !levelState) return;
    const ctx = canvas.getContext('2d');

    const {
      width, height, grid, playerRow, playerCol, blocks, collectibles,
      isExitOpen, switches, switchState, timedBarriers,
      magnetZones, gravityLockZones, laserRows, laserCols,
      tick, won, gameOver,
    } = levelState;

    // Reset or lerp visual positions
    const vp = visualPosRef.current;
    const stateSig = `${width}x${height}_${blocks?.length || 0}`;
    if (vp.levelId !== stateSig || Math.abs(vp.playerRow - playerRow) > height || Math.abs(vp.playerCol - playerCol) > width) {
      vp.levelId = stateSig;
      vp.playerRow = playerRow;
      vp.playerCol = playerCol;
      vp.blocks = (blocks || []).map(b => ({ row: b.row, col: b.col }));
    } else {
      const speed = reducedMotion ? 1 : 0.35;
      vp.playerRow += (playerRow - vp.playerRow) * speed;
      vp.playerCol += (playerCol - vp.playerCol) * speed;
      if (Math.abs(playerRow - vp.playerRow) < 0.02) vp.playerRow = playerRow;
      if (Math.abs(playerCol - vp.playerCol) < 0.02) vp.playerCol = playerCol;

      (blocks || []).forEach((b, i) => {
        if (!vp.blocks[i]) vp.blocks[i] = { row: b.row, col: b.col };
        vp.blocks[i].row += (b.row - vp.blocks[i].row) * speed;
        vp.blocks[i].col += (b.col - vp.blocks[i].col) * speed;
        if (Math.abs(b.row - vp.blocks[i].row) < 0.02) vp.blocks[i].row = b.row;
        if (Math.abs(b.col - vp.blocks[i].col) < 0.02) vp.blocks[i].col = b.col;
      });
    }

    const cw = Math.floor(canvas.width / width);
    const ch = Math.floor(canvas.height / height);
    const cellSize = Math.max(12, Math.min(cw, ch));
    const offsetX = Math.floor((canvas.width - cellSize * width) / 2);
    const offsetY = Math.floor((canvas.height - cellSize * height) / 2);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Background chamber
    ctx.fillStyle = '#070d18';
    ctx.fillRect(offsetX, offsetY, cellSize * width, cellSize * height);

    // Subtle grid lines
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.7)';
    ctx.lineWidth = 0.5;
    for (let r = 0; r <= height; r++) {
      ctx.beginPath();
      ctx.moveTo(offsetX, offsetY + r * cellSize);
      ctx.lineTo(offsetX + width * cellSize, offsetY + r * cellSize);
      ctx.stroke();
    }
    for (let c = 0; c <= width; c++) {
      ctx.beginPath();
      ctx.moveTo(offsetX + c * cellSize, offsetY);
      ctx.lineTo(offsetX + c * cellSize, offsetY + height * cellSize);
      ctx.stroke();
    }

    frameRef.current = (frameRef.current + 1) % 360;
    const pulse = Math.sin(frameRef.current * 0.08) * 0.5 + 0.5;

    // Draw Magnet Zones (underlay)
    for (const mz of (magnetZones || [])) {
      const mx = offsetX + mz.c * cellSize;
      const my = offsetY + mz.r * cellSize;
      const mw = mz.w * cellSize;
      const mh = mz.h * cellSize;
      ctx.fillStyle = `rgba(56, 189, 248, ${0.12 + pulse * 0.08})`;
      ctx.fillRect(mx, my, mw, mh);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(mx + 1, my + 1, mw - 2, mh - 2);
      ctx.setLineDash([]);
      const arrow = GRAVITY[mz.dir?.toUpperCase()]?.label || '→';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.75)';
      ctx.font = `bold ${Math.floor(cellSize * 0.4)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`🧲${arrow}`, mx + mw / 2, my + mh / 2);
    }

    // Draw Gravity Lock Zones (underlay)
    for (const gz of (gravityLockZones || [])) {
      const gx = offsetX + gz.c * cellSize;
      const gy = offsetY + gz.r * cellSize;
      const gw = gz.w * cellSize;
      const gh = gz.h * cellSize;
      ctx.fillStyle = `rgba(192, 132, 252, ${0.12 + pulse * 0.08})`;
      ctx.fillRect(gx, gy, gw, gh);
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(gx + 1, gy + 1, gw - 2, gh - 2);
      const arrow = GRAVITY[gz.dir?.toUpperCase()]?.label || '↓';
      ctx.fillStyle = 'rgba(192, 132, 252, 0.8)';
      ctx.font = `bold ${Math.floor(cellSize * 0.36)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`🔒${arrow}`, gx + gw / 2, gy + gh / 2);
    }

    // Draw cells
    for (let r = 0; r < height; r++) {
      for (let c = 0; c < width; c++) {
        const cell = grid[r * width + c];
        const x = offsetX + c * cellSize;
        const y = offsetY + r * cellSize;
        const pad = 1;

        if (cell === CELL.EMPTY || cell === CELL.PLAYER_START) continue;

        if (cell === CELL.WALL) {
          ctx.fillStyle = '#18243c';
          ctx.fillRect(x + pad, y + pad, cellSize - pad * 2, cellSize - pad * 2);
          ctx.fillStyle = '#25385c';
          ctx.fillRect(x + pad, y + pad, cellSize - pad * 2, 2);
          ctx.fillRect(x + pad, y + pad, 2, cellSize - pad * 2);
          continue;
        }

        if (cell === CELL.EXIT) {
          const alpha = isExitOpen ? (0.55 + pulse * 0.4) : 0.25;
          ctx.fillStyle = isExitOpen ? `rgba(34, 197, 94, ${alpha})` : '#334155';
          ctx.fillRect(x + pad, y + pad, cellSize - pad * 2, cellSize - pad * 2);
          if (isExitOpen) {
            ctx.strokeStyle = `rgba(74, 222, 128, ${0.5 + pulse * 0.5})`;
            ctx.lineWidth = 2;
            ctx.strokeRect(x + pad * 3, y + pad * 3, cellSize - pad * 6, cellSize - pad * 6);
          }
          ctx.fillStyle = isExitOpen ? '#ffffff' : '#64748b';
          ctx.font = `${Math.floor(cellSize * 0.48)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(isExitOpen ? '⬟' : '🔒', x + cellSize / 2, y + cellSize / 2);
          continue;
        }

        if (cell === CELL.SWITCH) {
          const isOn = switchState[`${r}_${c}`];
          ctx.fillStyle = isOn ? '#064e3b' : '#1e293b';
          ctx.fillRect(x + pad, y + pad, cellSize - pad * 2, cellSize - pad * 2);
          ctx.fillStyle = isOn ? '#10b981' : '#f59e0b';
          ctx.font = `${Math.floor(cellSize * 0.5)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('◉', x + cellSize / 2, y + cellSize / 2);
          continue;
        }

        if (cell === CELL.DOOR) {
          const doorKey = `door_${r}_${c}`;
          const swId = Object.keys(switches || {}).find(sid => switches[sid] === doorKey);
          const isOpen = swId && switchState[swId];
          if (!isOpen) {
            ctx.fillStyle = '#7f1d1d';
            ctx.fillRect(x + pad, y + pad, cellSize - pad * 2, cellSize - pad * 2);
            ctx.fillStyle = '#f87171';
            ctx.font = `${Math.floor(cellSize * 0.5)}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('▬', x + cellSize / 2, y + cellSize / 2);
          } else {
            ctx.strokeStyle = 'rgba(16, 185, 129, 0.35)';
            ctx.lineWidth = 1;
            ctx.strokeRect(x + pad * 2, y + pad * 2, cellSize - pad * 4, cellSize - pad * 4);
          }
          continue;
        }

        if (cell === CELL.HAZARD) {
          const hPulse = Math.sin(frameRef.current * 0.14 + r + c) * 0.25 + 0.7;
          ctx.fillStyle = `rgba(239, 68, 68, ${hPulse * 0.55})`;
          ctx.fillRect(x + pad, y + pad, cellSize - pad * 2, cellSize - pad * 2);
          ctx.fillStyle = `rgba(254, 202, 202, ${hPulse})`;
          ctx.font = `bold ${Math.floor(cellSize * 0.45)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('✕', x + cellSize / 2, y + cellSize / 2);
          continue;
        }

        if (cell === CELL.TIMED_BARRIER) {
          const barrier = (timedBarriers || []).find(b => b.row === r && b.col === c);
          const isOpen = barrier && isBarrierOpen(barrier, tick);
          if (!isOpen) {
            ctx.fillStyle = '#7c2d12';
            ctx.fillRect(x + pad, y + pad, cellSize - pad * 2, cellSize - pad * 2);
            ctx.fillStyle = '#fb923c';
            ctx.font = `${Math.floor(cellSize * 0.48)}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('█', x + cellSize / 2, y + cellSize / 2);
          } else {
            ctx.strokeStyle = 'rgba(251, 146, 60, 0.35)';
            ctx.setLineDash([3, 3]);
            ctx.strokeRect(x + pad * 2, y + pad * 2, cellSize - pad * 4, cellSize - pad * 4);
            ctx.setLineDash([]);
          }
          continue;
        }

        if (cell === CELL.COLLECTIBLE) {
          const collected = (collectibles || []).find(co => co.row === r && co.col === c && co.found);
          if (!collected) {
            const cp = Math.sin(frameRef.current * 0.08 + r + c) * 0.3 + 0.7;
            ctx.fillStyle = `rgba(250, 204, 21, ${cp * 0.2})`;
            ctx.fillRect(x + pad, y + pad, cellSize - pad * 2, cellSize - pad * 2);
            ctx.fillStyle = `rgba(250, 204, 21, ${cp})`;
            ctx.font = `${Math.floor(cellSize * 0.5)}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('◆', x + cellSize / 2, y + cellSize / 2);
          }
          continue;
        }

        if (cell === CELL.PLATFORM) {
          ctx.fillStyle = '#64748b';
          ctx.fillRect(x + pad, y + cellSize - 5 - pad, cellSize - pad * 2, 4);
          continue;
        }
      }
    }

    // Draw Horizontal Lasers
    for (const laser of (laserRows || [])) {
      const minC = laser.minCol !== undefined ? laser.minCol : 1;
      const maxC = laser.maxCol !== undefined ? laser.maxCol : width - 2;
      const active = isLaserActive(laser, tick);
      const y = offsetY + laser.row * cellSize + cellSize / 2;
      const x1 = offsetX + minC * cellSize;
      const x2 = offsetX + (maxC + 1) * cellSize;

      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(x2, y);
      if (active) {
        ctx.strokeStyle = `rgba(239, 68, 68, ${0.7 + pulse * 0.3})`;
        ctx.lineWidth = Math.max(3, cellSize * 0.16);
        ctx.stroke();
        ctx.strokeStyle = '#fecaca';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.25)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // Draw Vertical Lasers
    for (const laser of (laserCols || [])) {
      const minR = laser.minRow !== undefined ? laser.minRow : 1;
      const maxR = laser.maxRow !== undefined ? laser.maxRow : height - 2;
      const active = isLaserActive(laser, tick);
      const x = offsetX + laser.col * cellSize + cellSize / 2;
      const y1 = offsetY + minR * cellSize;
      const y2 = offsetY + (maxR + 1) * cellSize;

      ctx.beginPath();
      ctx.moveTo(x, y1);
      ctx.lineTo(x, y2);
      if (active) {
        ctx.strokeStyle = `rgba(239, 68, 68, ${0.7 + pulse * 0.3})`;
        ctx.lineWidth = Math.max(3, cellSize * 0.16);
        ctx.stroke();
        ctx.strokeStyle = '#fecaca';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.25)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // Draw blocks using smooth visual positions
    for (let i = 0; i < (blocks || []).length; i++) {
      const vb = vp.blocks[i] || blocks[i];
      const x = offsetX + vb.col * cellSize;
      const y = offsetY + vb.row * cellSize;
      const pad = 3;
      const bp = Math.sin(frameRef.current * 0.06) * 0.25 + 0.75;
      ctx.fillStyle = 'rgba(192, 132, 252, 0.28)';
      ctx.fillRect(x + pad, y + pad, cellSize - pad * 2, cellSize - pad * 2);
      ctx.strokeStyle = `rgba(192, 132, 252, ${bp})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(x + pad + 1, y + pad + 1, cellSize - pad * 2 - 2, cellSize - pad * 2 - 2);
      ctx.fillStyle = `rgba(216, 180, 254, ${bp})`;
      ctx.font = `${Math.floor(cellSize * 0.45)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('■', x + cellSize / 2, y + cellSize / 2);
    }

    // Draw player using smooth visual position
    const px = offsetX + vp.playerCol * cellSize;
    const py = offsetY + vp.playerRow * cellSize;
    if (!gameOver) {
      const pp = Math.sin(frameRef.current * 0.1) * 0.25 + 0.75;
      const cx = px + cellSize / 2;
      const cy = py + cellSize / 2;

      const grd = ctx.createRadialGradient(cx, cy, 2, cx, cy, cellSize * 0.75);
      grd.addColorStop(0, `rgba(0, 229, 255, ${pp * 0.45})`);
      grd.addColorStop(1, 'rgba(0, 229, 255, 0)');
      ctx.fillStyle = grd;
      ctx.fillRect(px - cellSize * 0.2, py - cellSize * 0.2, cellSize * 1.4, cellSize * 1.4);

      const r = cellSize * 0.35;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6;
        const ix = cx + r * Math.cos(angle);
        const iy = cy + r * Math.sin(angle);
        if (i === 0) ctx.moveTo(ix, iy); else ctx.lineTo(ix, iy);
      }
      ctx.closePath();
      ctx.fillStyle = won ? '#22c55e' : `rgba(0, 229, 255, ${pp})`;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      const grav = GRAVITY[(gravityDir || 'down').toUpperCase()];
      if (grav) {
        const ax = cx + grav.dc * cellSize * 0.42;
        const ay = cy + grav.dr * cellSize * 0.42;
        ctx.fillStyle = '#ffffff';
        ctx.font = `bold ${Math.floor(cellSize * 0.28)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(grav.label, ax, ay);
      }
    } else {
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px + cellSize * 0.22, py + cellSize * 0.22);
      ctx.lineTo(px + cellSize * 0.78, py + cellSize * 0.78);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px + cellSize * 0.78, py + cellSize * 0.22);
      ctx.lineTo(px + cellSize * 0.22, py + cellSize * 0.78);
      ctx.stroke();
    }

    if (isFlashing) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.3)';
      ctx.fillRect(offsetX, offsetY, cellSize * width, cellSize * height);
    }

    if (won) {
      const winPulse = Math.sin(frameRef.current * 0.12) * 0.3 + 0.7;
      ctx.fillStyle = `rgba(34, 197, 94, ${winPulse * 0.16})`;
      ctx.fillRect(offsetX, offsetY, cellSize * width, cellSize * height);
    }
  }, [levelState, gravityDir, isFlashing, reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeObserver = new ResizeObserver(() => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (rect) {
        canvas.width = rect.width;
        canvas.height = rect.height;
        draw();
      }
    });

    const parent = canvas.parentElement;
    if (parent) resizeObserver.observe(parent);

    return () => resizeObserver.disconnect();
  }, [draw]);

  useEffect(() => {
    let running = true;
    const loop = () => {
      if (!running) return;
      draw();
      animRef.current = requestAnimationFrame(loop);
    };
    animRef.current = requestAnimationFrame(loop);
    return () => {
      running = false;
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [draw]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', height: '100%', display: 'block' }}
      aria-label="Gravity Shift game board"
    />
  );
}
