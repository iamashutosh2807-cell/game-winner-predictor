/* ══════════════════════════════════════════════════════════
   js/utils.js  —  Shared Utility Functions
   Concepts: Arrays, Number Theory (GCD), Bit Manipulation
   ══════════════════════════════════════════════════════════ */

/**
 * Parse a string of space/comma-separated integers into an array.
 * Equivalent to reading into vector<int> in C++.
 */
function parseInts(str) {
  return str
    .split(/[\s,]+/)
    .map(Number)
    .filter(n => !isNaN(n) && n > 0);
}

/**
 * Convert number to zero-padded binary string.
 * Demonstrates: Bit Manipulation — binary representation.
 */
function toBinary(n, bits = 8) {
  return n.toString(2).padStart(bits, '0');
}

/**
 * Find minimum bits needed to represent the largest value in array.
 */
function numBits(arr) {
  const mx = Math.max(...arr, 1);
  return Math.max(4, mx.toString(2).length);
}

/**
 * Euclidean GCD — Number Theory.
 * gcd(a, b) = gcd(b, a % b)
 */
function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}

/**
 * Render the winner result box.
 * P-position (XOR=0) → Player 2 wins.
 * N-position (XOR≠0) → Player 1 wins.
 */
function showResult(id, p1Wins, xorVal) {
  const box = document.getElementById(id);
  box.style.display = 'block';
  box.className = 'result-box ' + (p1Wins ? 'win1' : 'win2');
  box.innerHTML = `
    <div class="result-label">
      ${p1Wins ? '🏆 N-Position — First Player Wins' : '💀 P-Position — Second Player Wins'}
    </div>
    <div class="winner-text">
      ${p1Wins ? 'Player 1 Wins! 🎉' : 'Player 2 Wins! 🎉'}
    </div>
    <div class="win-reason">
      XOR Result = <strong>${xorVal}</strong> &nbsp;→&nbsp;
      ${p1Wins
        ? 'Non-zero XOR: Player 1 (first mover) has a guaranteed winning strategy.'
        : 'XOR = 0: No matter what Player 1 does, Player 2 can always respond to win.'}
    </div>`;
}

/**
 * Build a visual XOR binary-column breakdown.
 * Demonstrates: Bit Manipulation — XOR column addition.
 */
function buildXORDemo(values, finalXOR, containerId) {
  const bits = numBits(values);
  const container = document.getElementById(containerId);
  container.innerHTML = '';

  values.forEach((v, i) => {
    const row = document.createElement('div');
    row.className = 'xor-row';
    row.innerHTML = `
      <span class="xor-op">${i === 0 ? ' ' : '⊕'}</span>
      <span class="xor-num">${v}</span>
      <span class="xor-bits">${toBinary(v, bits)}</span>`;
    container.appendChild(row);
  });

  // Divider
  const divider = document.createElement('div');
  divider.style.borderTop = '1px solid var(--border)';
  container.appendChild(divider);

  // Result row
  const res = document.createElement('div');
  res.className = 'xor-row xor-result-row';
  res.innerHTML = `
    <span class="xor-op">=</span>
    <span class="xor-num">${finalXOR}</span>
    <span class="xor-bits">${toBinary(finalXOR, bits)}</span>`;
  container.appendChild(res);
}

/**
 * Tab switcher — shows the clicked panel, hides the rest.
 */
function switchTab(name, e) {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('panel-' + name).classList.add('active');
  e.currentTarget.classList.add('active');
}