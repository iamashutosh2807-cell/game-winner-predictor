/* ══════════════════════════════════════════════════════════
   js/nim.js  —  Classic Nim Game Logic
   Concepts Used:
     • Game Theory  — Nim / Sprague-Grundy (Grundy(n) = n for single pile)
     • Bit Manipulation — XOR of pile sizes
     • Arrays — prefix XOR computation (like prefix sums)
     • STL equiv — Array as vector, running accumulator
   ══════════════════════════════════════════════════════════ */

/**
 * Entry point: reads input, computes XOR, renders all outputs.
 * TIME:  O(n)   SPACE: O(n)
 *
 * Core theory:
 *   Sprague-Grundy: Grundy(n) = n for a single Nim pile.
 *   XOR of all pile sizes:
 *     = 0 → P-position → Player 2 (second mover) wins
 *     ≠ 0 → N-position → Player 1 (first mover) wins
 */
function solveNim() {
  const piles = parseInts(document.getElementById('nim-input').value);
  if (!piles.length) { alert('Enter at least one pile!'); return; }

  let xorSum = 0;
  const prefixXOR = []; // prefix XOR array — same technique as prefix sums

  for (const p of piles) {
    xorSum ^= p;           // running XOR — Bit Manipulation
    prefixXOR.push(xorSum);
  }

  const p1Wins = xorSum !== 0;

  showResult('nim-result', p1Wins, xorSum);
  buildNimTable(piles, prefixXOR, xorSum);
  buildXORDemo(piles, xorSum, 'nim-xor-demo');
  buildNimHint(piles, xorSum, p1Wins);
  document.getElementById('nim-steps').style.display = 'block';
}

/**
 * Build the Pile · Binary · Prefix XOR table.
 */
function buildNimTable(piles, prefixXOR, finalXOR) {
  const bits  = numBits(piles);
  const tbody = document.querySelector('#nim-table tbody');
  tbody.innerHTML = '';

  piles.forEach((pile, i) => {
    const isLast = i === piles.length - 1;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="color:var(--muted)">${i + 1}</td>
      <td style="color:var(--text); font-family:var(--mono)">${pile}</td>
      <td class="bit-cell">${toBinary(pile, bits)}</td>
      <td class="${isLast ? (finalXOR === 0 ? 'xor-zero' : 'xor-total') : ''}"
          style="font-family:var(--mono)">
        ${prefixXOR[i]}
        ${isLast ? (finalXOR === 0 ? '✓ P-position' : '✓ N-position') : ''}
      </td>`;
    tbody.appendChild(tr);
  });
}

/**
 * Build the winning strategy hint.
 * Player 1 winning move: find pile i where (piles[i] XOR xorSum) < piles[i].
 * Reducing pile i to that target sets overall XOR = 0 → opponent in P-position.
 */
function buildNimHint(piles, xorSum, p1Wins) {
  const hintEl = document.getElementById('nim-hint');
  hintEl.style.display = 'block';

  if (!p1Wins) {
    hintEl.innerHTML = `
      <strong>🧩 Why Player 2 Wins:</strong><br>
      XOR = 0 → <em>P-position</em>. Player 1 is already in a losing state with optimal play.<br>
      Any move Player 1 makes will break the XOR = 0 balance, giving Player 2 a winning response.<br>
      <strong>Player 2's strategy:</strong> After every Player 1 move, restore XOR to 0. Eventually Player 1 has nothing left to take.`;
    return;
  }

  let hint = `<strong>🧩 Why Player 1 Wins:</strong><br>
    XOR = ${xorSum} ≠ 0 → <em>N-position</em>. Player 1 can force a win!<br><br>
    <strong>Winning first move:</strong><br>`;

  for (let i = 0; i < piles.length; i++) {
    const target = piles[i] ^ xorSum; // XOR cancellation trick
    if (target < piles[i]) {
      hint += `Remove <strong>${piles[i] - target}</strong> object(s) from Pile ${i + 1}
               (reduce ${piles[i]} → ${target}).<br>
               This sets overall XOR = 0, putting Player 2 in a losing P-position.`;
      break;
    }
  }

  hintEl.innerHTML = hint;
}

/**
 * Load a quick example into the input and auto-solve.
 */
function loadNimEx(val) {
  document.getElementById('nim-input').value = val;
  solveNim();
}

/**
 * Generate a random game — 50% chance P1 wins, 50% P2 wins.
 */
function randomNim() {
  const makeP2Wins = Math.random() < 0.5;
  let piles;

  if (makeP2Wins) {
    // Construct piles with XOR = 0: a, b, (a XOR b) — guaranteed XOR = 0
    const a = Math.floor(Math.random() * 8) + 1;
    const b = Math.floor(Math.random() * 8) + 1;
    const c = a ^ b;
    piles = c === 0 ? [a, a] : [a, b, c]; // fallback if c = 0
  } else {
    // Construct piles with XOR ≠ 0
    do {
      const n = Math.floor(Math.random() * 3) + 2;
      piles = Array.from({ length: n }, () => Math.floor(Math.random() * 12) + 1);
    } while (piles.reduce((a, b) => a ^ b, 0) === 0);
  }

  document.getElementById('nim-input').value = piles.join(' ');
  solveNim();
}

/**
 * Clear Nim inputs and outputs.
 */
function clearNim() {
  document.getElementById('nim-input').value = '';
  document.getElementById('nim-result').style.display = 'none';
  document.getElementById('nim-steps').style.display  = 'none';
}