# 🎮 Game Winner Predictor
### Competitive Programming Lab Project — JIIT Noida

A frontend-only web app that predicts winners in combinatorial games using
**Game Theory**, **XOR / Bit Manipulation**, and **Grundy Numbers**.

---

## 📁 Folder Structure

```
game-winner-predictor/
│
├── index.html          ← HTML structure & layout
│
├── css/
│   └── style.css       ← All styling (dark theme, animations, components)
│
├── js/
│   ├── utils.js        ← Shared helpers: parseInts, toBinary, gcd, showResult, buildXORDemo, switchTab
│   ├── nim.js          ← Nim game: XOR of piles, prefix XOR table, winning move hint
│   ├── grundy.js       ← Custom piles: Sprague-Grundy, MEX, Map/Set memoization
│   └── xor.js          ← XOR challenge: prefix XOR array, O(1) range query, GCD
│
└── README.md           ← This file
```

---

## 🎮 Game Modes

### 1. Nim Game
- Enter pile sizes → computes XOR of all piles
- XOR ≠ 0 → Player 1 wins (N-position) | XOR = 0 → Player 2 wins (P-position)
- Shows binary breakdown, prefix XOR table, winning move hint
- Quick examples for both P1 and P2 win cases

### 2. Custom Piles — Grundy Numbers
- Define allowed move sizes + add pile sizes
- Computes `Grundy(n) = mex{ Grundy(n-k) | k ∈ moves }` for each pile
- Uses Map for memoization, Set for MEX computation
- XOR of all Grundy values → winner

### 3. XOR Challenge
- Enter an array of numbers
- Prefix XOR array built in O(n) → range queries in O(1)
- GCD of array shown as Number Theory concept
- Quick examples for both outcomes

---

## 🚀 How to Run

**Locally (via server — recommended):**
```bash
# Python
python -m http.server 8000
# Then open http://localhost:8000
```

**VS Code:** Use the Live Server extension → right-click `index.html` → Open with Live Server.

> ⚠️ Opening `index.html` by double-click (file:// protocol) blocks external `.js` files in some browsers. Use a local server or VS Code Live Server instead.

---

## ☁️ Deploy on Netlify

**Drag & Drop (fastest):**
1. Go to [netlify.com](https://netlify.com) → Add new site → Deploy manually
2. Drag the entire `game-winner-predictor/` folder onto the page
3. Done — live URL in seconds

**Via GitHub:**
1. Push project to GitHub
2. Netlify → Import from Git → select repo → Deploy site

---

## 🧩 Key Algorithms

```javascript
// Nim: XOR of pile sizes
let xorSum = 0;
piles.forEach(p => xorSum ^= p);
const p1Wins = xorSum !== 0;

// Grundy number with memoization (Map) and MEX (Set)
function computeGrundy(n, moves, memo) {
  if (memo.has(n)) return memo.get(n);
  const reachable = new Set();
  for (const m of moves)
    if (n - m >= 0) reachable.add(computeGrundy(n - m, moves, memo));
  let mex = 0;
  while (reachable.has(mex)) mex++;
  memo.set(n, mex);
  return mex;
}

// Prefix XOR: O(n) build, O(1) range query
const pxor = [0];
arr.forEach(v => pxor.push(pxor.at(-1) ^ v));
const rangeXOR = pxor[R + 1] ^ pxor[L];
```

---

*Competitive Programming Lab · JIIT Noida*