// Static scoring contract. The games database can disable a category, never
// supply SQL fragments or change the meaning of already collected results.
const sequence = (count, make) => Array.from({ length: count }, (_, i) => make(i + 1));
const difficulties = ['easy', 'medium', 'hard'];
export const categories = [];
function add(game, keys, metric, max, min = 1) {
  for (const key of keys) categories.push({
    game, key, metric, min, max, version: 1,
    direction: metric === 'moves' || metric === 'time_ms' ? 'asc' : 'desc',
  });
}
add('tic-tac-toe', difficulties.map(d => 'bot-' + d), 'streak', 10000);
add('sudoku', [...difficulties, 'expert', 'master'], 'time_ms', 86400000, 10000);
add('gravity-shift', ['campaign'], 'level', 48, 2);
add('gravity-shift', sequence(48, n => 'level-' + n), 'time_ms', 3600000, 100);
add('nexus', sequence(30, n => 'journey-' + n), 'moves', 10000);
add('prism', ['rush', ...sequence(20, n => 'classic-' + n)], 'score', 100000000);

export function category(game, key) {
  return categories.find(c => c.game === game && c.key === key);
}

export function eligible(rule, value) {
  return !!rule && Number.isSafeInteger(value) && value >= rule.min && value <= rule.max &&
    (rule.game !== 'sudoku' || value % 1000 === 0);
}

