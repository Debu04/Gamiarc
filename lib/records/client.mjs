import { category, eligible } from './categories.mjs';

let current = null;
const best = new Map();

export function recordSession(next) {
  if (current === next) return;
  best.clear();
  current = next;
  window.dispatchEvent(new Event('gamiarc-session'));
}

export function beginRecord() {
  return current;
}

// Never wait for the network in gameplay. No local save keys or guest queues.
export async function finishRecord(owner, game, key, value) {
  if (!owner || owner !== current) return;
  const rule = category(game, key);
  if (!eligible(rule, value)) return;
  const previous = best.get(rule);
  if (previous != null && (rule.direction === 'asc' ? value >= previous : value <= previous)) return;
  best.set(rule, value);
  try {
    const response = await fetch('/api/records', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ game, key, value, owner, version: rule.version }),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error();
    const result = await response.json();
    if (owner === current && best.get(rule) === value) best.set(rule, result.best);
  } catch {
    if (owner === current && best.get(rule) === value) best.delete(rule);
  }
}

