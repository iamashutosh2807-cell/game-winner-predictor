/* ══════════════════════════════════════════════════════════
   js/xor.js  —  XOR Challenge Game
   Concepts Used:
     • Bit Manipulation  — XOR properties, bitwise operations
     • Array Techniques  — Prefix XOR (analogous to Prefix Sums)
     • Number Theory     — GCD of array elements
     • Game Theory       — XOR = 0 → balanced (P-position)
   ══════════════════════════════════════════════════════════ */

/**
 * Entry point: build prefix XOR array, answer range query, determine winner.
 *
 * Prefix XOR = Prefix Sum with XOR operator:
 *   pxor[0] = 0
 *   pxor[i] = pxor[i-1] XOR arr[i-1]
 *   XOR(L, R) = pxor[R+1] XOR pxor[L]   ← O(1) range query
 *
 * TIME:  O(n) preprocess + O(1) query
 * SPACE: O(n)
 *
 * Game rule:
 *   fullXOR = 0 → P-position → Player 2 wins
 *   fullXOR ≠ 0 → N-position → Player 1 wins
 */
function solveXOR() {
  const arr = parseInts(document.getElementById('xor-input').value);
  if (!arr.length) { alert('Enter at least one number!'); return; }

  let L = parseInt(document.getElementById('xor-l').value);
  let R = parseInt(document.getElementById('xor-r').value);

  // Clamp L and R to valid range — no crash on bad input
  if (isNaN(L)) L = 0;
  if (isNaN(R)) R = arr.length - 1;
  L = Math.max(0, Math.min(L, arr.length - 1));
  R = Math.max(L, Math.min(R, arr.length - 1));

  // Build prefix XOR — O(n)
  const pxor = [0]; // identity: pxor[0] = 0
  for (const v of arr) {
    pxor.push(pxor[pxor.length - 1] ^ v);
  }

  const fullXOR  = pxor[arr.length];        // XOR of all elements
  const rangeXOR = pxor[R + 1] ^ pxor[L];  // O(1) range query
  const p1Wins   = fullXOR !== 0;

  showResult('xor-result', p1Wins, fullXOR);
  buildPrefixXORVis(arr, pxor, L, R);
  buildXORQueryDetail(pxor, L, R, rangeXOR);
  buildXORDemo(arr, fullXOR, 'xor-full-demo');
  buildXORHint(arr, fullXOR, rangeXOR, L, R, p1Wins);
  document.getElementById('xor-steps').style.display = 'block';
}

/**
 * Two-row prefix-XOR visualizer.
 * Top row: array values. Bottom row: prefix XOR values.
 * Highlighted columns: range [L, R].
 */
function buildPrefixXORVis(arr, pxor, L, R) {
  let html = '<div class="prefix-row">';
  html += arr.map((v, i) => `
    <div class="prefix-cell">
      <div class="p-val" style="${i >= L && i <= R ? 'border-color:var(--accent);' : ''}">${v}</div>
      <div class="p-pfx">${pxor[i + 1]}</div>
      <div class="p-idx">[${i}]</div>
    </div>`).join('');
  html += '</div>';
  html += `<div style="font-family:var(--mono);font-size:11px;color:var(--muted);margin-top:8px">
    Top row: array values &nbsp;|&nbsp;
    Bottom row (cyan): prefix XOR &nbsp;|&nbsp;
    Highlighted: range [${L}, ${R}]
  </div>`;
  document.getElementById('prefix-xor-vis').innerHTML = html;
}

/**
 * Step-by-step range XOR derivation using prefix XOR.
 */
function buildXORQueryDetail(pxor, L, R, rangeXOR) {
  const bits = numBits([pxor[R + 1], pxor[L], rangeXOR, 1]);
  document.getElementById('xor-query-detail').innerHTML = `
    <div style="font-family:var(--mono);font-size:13px;line-height:2.2;
                background:var(--surface2);padding:14px 18px;
                border-radius:8px;border:1px solid var(--border)">
      pxor[${R + 1}] = <span style="color:var(--accent)">${pxor[R + 1]}</span>
        &nbsp;(${toBinary(pxor[R + 1], bits)})<br>
      pxor[${L}] &nbsp;&nbsp;= <span style="color:var(--accent)">${pxor[L]}</span>
        &nbsp;(${toBinary(pxor[L], bits)})<br>
      XOR(${L}, ${R}) = pxor[${R + 1}] ⊕ pxor[${L}]
        = <span style="color:var(--green);font-weight:700">${rangeXOR}</span>
        &nbsp;(${toBinary(rangeXOR, bits)})
    </div>`;
}

/**
 * Analysis hint combining Game Theory + Number Theory (GCD).
 */
function buildXORHint(arr, fullXOR, rangeXOR, L, R, p1Wins) {
  const g = arr.reduce((a, b) => gcd(a, b)); // GCD — Number Theory

  const hint = document.getElementById('xor-hint');
  hint.style.display = 'block';
  hint.innerHTML = `<strong>Analysis:</strong><br>
    • Full array XOR = <strong>${fullXOR}</strong>
      → ${p1Wins ? 'Player 1 wins (N-position)' : 'Player 2 wins (P-position)'}<br>
    • Subarray [${L}, ${R}] XOR = <strong>${rangeXOR}</strong><br>
    • GCD of all elements = <strong>${g}</strong> (Euclidean Algorithm — Number Theory)<br>
    • ${p1Wins
        ? 'XOR ≠ 0: Player 1 picks strategically to never let running XOR hit 0 on their own turn.'
        : 'XOR = 0: Array fully self-cancels. Player 2 mirrors every move — Player 1 always faces XOR = 0.'}`;
}

/**
 * Load a quick example — fill inputs and auto-solve.
 */
function loadXOREx(arr, l, r) {
  document.getElementById('xor-input').value = arr;
  document.getElementById('xor-l').value = l;
  document.getElementById('xor-r').value = r;
  solveXOR();
}

/**
 * Generate a random game — 50% P1 wins, 50% P2 wins.
 */
function randomXOR() {
  const makeP2Wins = Math.random() < 0.5;
  let arr;

  if (makeP2Wins) {
    // Build array with XOR = 0: use duplicate pairs
    const pairs = Math.floor(Math.random() * 2) + 2;
    arr = [];
    for (let i = 0; i < pairs; i++) {
      const v = Math.floor(Math.random() * 12) + 1;
      arr.push(v, v); // v XOR v = 0
    }
    arr.sort(() => Math.random() - 0.5); // shuffle
  } else {
    // Build array with XOR ≠ 0
    do {
      const n = Math.floor(Math.random() * 4) + 3;
      arr = Array.from({ length: n }, () => Math.floor(Math.random() * 15) + 1);
    } while (arr.reduce((a, b) => a ^ b, 0) === 0);
  }

  document.getElementById('xor-input').value = arr.join(' ');
  document.getElementById('xor-l').value = 0;
  document.getElementById('xor-r').value = arr.length - 1;
  solveXOR();
}