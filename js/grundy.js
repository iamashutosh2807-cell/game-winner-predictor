/* ══════════════════════════════════════════════════════════
   js/grundy.js  —  Custom Pile Game with Grundy Numbers
   Concepts Used:
     • Game Theory  — Sprague-Grundy theorem, MEX function
     • STL equiv    — Map (memoization), Set (reachable states)
     • Bit Manipulation — XOR of Grundy values
     • Arrays       — pile management (vector<int> equivalent)
     • Number Theory — modular periodicity of Grundy sequences
   ══════════════════════════════════════════════════════════ */

/** Global pile list — equivalent to std::vector<int> in C++ */
let customPiles = [];

/* ── PILE MANAGEMENT ─────────────────────────────────────── */

function addPile() {
  const v = parseInt(document.getElementById('pile-add').value);
  if (isNaN(v) || v < 1 || v > 99) { alert('Enter a valid pile size (1–99)'); return; }
  customPiles.push(v);   // vector.push_back(v)
  renderPiles();
  document.getElementById('pile-add').value = '';
}

function removePile(i) {
  customPiles.splice(i, 1); // vector.erase(it)
  renderPiles();
}

function renderPiles() {
  const list = document.getElementById('pile-display');
  list.innerHTML = customPiles.length === 0
    ? '<span style="font-family:var(--mono);font-size:12px;color:var(--muted)">No piles added yet…</span>'
    : customPiles.map((p, i) => `
        <span class="pile-tag">${p}
          <button class="remove" onclick="removePile(${i})">×</button>
        </span>`).join('');
}

function resetCustom() {
  customPiles = [];
  renderPiles();
  document.getElementById('custom-result').style.display = 'none';
  document.getElementById('custom-steps').style.display  = 'none';
}

/**
 * Load a quick example — set moves + piles and auto-solve.
 */
function loadCustomEx(moves, piles) {
  document.getElementById('moves-input').value = moves.join(' ');
  customPiles = [...piles];
  renderPiles();
  solveCustom();
}

/* ── GRUNDY NUMBER COMPUTATION ───────────────────────────── */

/**
 * Compute Grundy number for pile of size n with given allowed moves.
 *
 * Algorithm:
 *   1. For each move m: if n-m >= 0, recurse to get Grundy(n-m)
 *   2. Collect all reachable Grundy values into a Set (std::set)
 *   3. Return mex = smallest non-negative integer NOT in the set
 *
 * Memoization via Map (std::unordered_map) → O(n × |moves|) total.
 *
 * @param {number}   n     — current pile size
 * @param {number[]} moves — allowed removal amounts
 * @param {Map}      memo  — memoization cache
 * @returns {number} Grundy value
 */
function computeGrundy(n, moves, memo) {
  if (memo.has(n)) return memo.get(n); // cache hit

  const reachable = new Set(); // STL std::set equivalent
  for (const m of moves) {
    if (n - m >= 0) reachable.add(computeGrundy(n - m, moves, memo));
  }

  // MEX — minimum excludant
  let mex = 0;
  while (reachable.has(mex)) mex++;

  memo.set(n, mex); // store in map
  return mex;
}

/* ── SOLVE & RENDER ──────────────────────────────────────── */

function solveCustom() {
  if (!customPiles.length) { alert('Add at least one pile!'); return; }

  const moves = parseInts(document.getElementById('moves-input').value);
  if (!moves.length) { alert('Enter at least one allowed move!'); return; }

  const memo = new Map(); // STL unordered_map equivalent

  // Compute Grundy value for each pile
  const grundyVals = customPiles.map(p => computeGrundy(p, moves, memo));

  // XOR of all Grundy values — Sprague-Grundy theorem
  const xorG   = grundyVals.reduce((acc, g) => acc ^ g, 0);
  const p1Wins = xorG !== 0;

  showResult('custom-result', p1Wins, xorG);
  buildGrundyOutput(customPiles, grundyVals, moves, memo, xorG);
  buildCustomHint(customPiles, grundyVals, xorG, p1Wins);
  document.getElementById('custom-steps').style.display = 'block';
}

/**
 * Build full Grundy sequence table + per-pile breakdown + XOR summary.
 */
function buildGrundyOutput(piles, grundyVals, moves, memo, xorG) {
  const maxN = Math.max(...piles, 8);

  // Full Grundy sequence table
  let html = `<div class="grundy-matrix"><table><thead><tr><th>n</th>`;
  for (let n = 0; n <= maxN; n++) html += `<th>${n}</th>`;
  html += `</tr></thead><tbody><tr><th>G(n)</th>`;
  for (let n = 0; n <= maxN; n++) {
    const g = computeGrundy(n, moves, memo);
    html += `<td class="${g ? 'nonzero' : 'zero'}">${g}</td>`;
  }
  html += `</tr></tbody></table></div>`;

  // Per-pile breakdown
  const bits = numBits([...grundyVals, 1]);
  html += `
    <div style="margin-top:18px; overflow-x:auto;">
      <table class="step-table">
        <thead><tr>
          <th>Pile</th><th>Size</th><th>Grundy(n)</th><th>Binary</th>
        </tr></thead>
        <tbody>
          ${piles.map((p, i) => `
            <tr>
              <td style="color:var(--muted)">${i + 1}</td>
              <td style="font-family:var(--mono)">${p}</td>
              <td style="font-family:var(--mono);color:var(--accent)">${grundyVals[i]}</td>
              <td class="bit-cell">${toBinary(grundyVals[i], bits)}</td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`;

  // XOR result summary
  html += `
    <div style="font-family:var(--mono);font-size:14px;margin-top:14px;
                padding:12px 16px;background:var(--surface2);
                border-radius:8px;border:1px solid var(--border)">
      XOR of Grundy values:
      <span style="color:var(--accent);font-weight:700">
        ${grundyVals.join(' ⊕ ')} = ${xorG}
      </span>
    </div>`;

  document.getElementById('grundy-output').innerHTML = html;
}

/**
 * Winning strategy hint using Grundy values.
 */
function buildCustomHint(piles, grundyVals, xorG, p1Wins) {
  const hint = document.getElementById('custom-hint');
  hint.style.display = 'block';

  if (!p1Wins) {
    hint.innerHTML = `<strong>🧩 Why Player 2 Wins:</strong><br>
      XOR of all Grundy numbers = 0 → <em>P-position</em>. Player 1 is already losing.<br>
      No matter which pile Player 1 reduces, Player 2 can always respond to restore XOR = 0.`;
    return;
  }

  let msg = `<strong>🧩 Why Player 1 Wins:</strong><br>
    XOR of Grundy values = ${xorG} ≠ 0 → <em>N-position</em>. Player 1 has a winning move!<br><br>`;

  for (let i = 0; i < piles.length; i++) {
    const target = grundyVals[i] ^ xorG; // XOR cancellation
    if (target < grundyVals[i]) {
      msg += `<strong>Winning move:</strong> Modify Pile ${i + 1} (size = ${piles[i]}, G = ${grundyVals[i]}) to reach Grundy = ${target}.<br>
              This sets overall XOR of Grundy values to 0 — putting Player 2 in a P-position.`;
      break;
    }
  }

  hint.innerHTML = msg;
}