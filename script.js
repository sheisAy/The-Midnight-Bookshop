
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const W = canvas.width;
const H = canvas.height;
const TILE = 48;

ctx.imageSmoothingEnabled = false;

const map = [
  "####################",
  "#....T......T......#",
  "#..T...............#",
  "#......####........#",
  "#......#..#....T...#",
  "#......#..#........#",
  "#..T...#..#........#",
  "#......####........#",
  "#..............T...#",
  "#....T.............#",
  "#.............T....#",
  "####################"
];

const player = {
  x: 120,
  y: 120,
  size: 25,
  speed: 3,
  direction: "down",
  moving: false,
  frame: 0
};

const keys = {};

const items = [
  { x: 360, y: 170, emoji: "🗝️", name: "Golden Key", found: false },
  { x: 650, y: 365, emoji: "📖", name: "Old Book", found: false },
  { x: 790, y: 120, emoji: "⭐", name: "Fallen Star", found: false }
];

const journal = [];

let message = "The rain has just stopped. Something is waiting for you tonight.";
let lastMessage = "";
let lastMessageTime = 0;

const locationName = document.getElementById("locationName");
const dialogueText = document.getElementById("dialogueText");
const questCount = document.getElementById("questCount");
const questText = document.getElementById("questText");
const inventoryItems = document.getElementById("inventoryItems");
const interactionHint = document.getElementById("interactionHint");

const modal = document.getElementById("journalModal");
const journalEntries = document.getElementById("journalEntries");

const rand = (min, max) => Math.random() * (max - min) + min;

function tileAt(x, y) {
  const col = Math.floor(x / TILE);
  const row = Math.floor(y / TILE);

  if (row < 0 || row >= map.length) return "#";
  if (col < 0 || col >= map[row].length) return "#";

  return map[row][col];
}

function blocked(x, y) {
  const r = player.size / 2;

  return (
    tileAt(x - r, y - r) === "#" ||
    tileAt(x + r, y - r) === "#" ||
    tileAt(x - r, y + r) === "#" ||
    tileAt(x + r, y + r) === "#"
  );
}

function drawGround() {
  for (let row = 0; row < map.length; row++) {
    for (let col = 0; col < map[row].length; col++) {
      const x = col * TILE;
      const y = row * TILE;
      const wall = map[row][col] === "#";

      ctx.fillStyle = wall ? "#29232d" : "#51404a";
      ctx.fillRect(x, y, TILE, TILE);

      if (!wall) {
        ctx.fillStyle = "#65505a";
        ctx.fillRect(x + 5, y + 6, 3, 3);

        ctx.fillStyle = "#423740";
        ctx.fillRect(x + 30, y + 29, 4, 3);

        if ((row + col) % 4 === 0) {
          ctx.fillStyle = "#79606a";
          ctx.fillRect(x + 17, y + 17, 2, 2);
        }
      } else {
        ctx.fillStyle = "#493747";
        ctx.fillRect(x + 4, y + 5, 40, 4);

        ctx.fillStyle = "#171620";
        ctx.fillRect(x + 7, y + 33, 35, 5);
      }
    }
  }
}

function drawTrees() {
  for (let row = 0; row < map.length; row++) {
    for (let col = 0; col < map[row].length; col++) {
      if (map[row][col] !== "T") continue;

      const x = col * TILE + 24;
      const y = row * TILE + 24;

      ctx.fillStyle = "#49302c";
      ctx.fillRect(x - 5, y + 5, 10, 25);

      ctx.fillStyle = "#263c35";
      ctx.fillRect(x - 18, y - 17, 36, 24);

      ctx.fillStyle = "#365344";
      ctx.fillRect(x - 13, y - 27, 26, 22);

      ctx.fillStyle = "#50694b";
      ctx.fillRect(x - 5, y - 24, 8, 7);
    }
  }
}

function drawLanterns() {
  const lanterns = [
    [240, 150],
    [570, 100],
    [820, 420],
    [430, 440]
  ];

  lanterns.forEach(([x, y]) => {
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 65);
    glow.addColorStop(0, "rgba(255,195,110,.25)");
    glow.addColorStop(1, "rgba(255,195,110,0)");

    ctx.fillStyle = glow;
    ctx.fillRect(x - 65, y - 65, 130, 130);

    ctx.fillStyle = "#6b4834";
    ctx.fillRect(x - 4, y - 18, 8, 22);

    ctx.fillStyle = "#ffd38a";
    ctx.fillRect(x - 5, y - 18, 10, 11);
  });
}

function drawItems() {
  items.forEach(item => {
    if (item.found) return;

    const bob = Math.sin(Date.now() / 250 + item.x) * 4;

    ctx.font = "28px serif";
    ctx.textAlign = "center";
    ctx.shadowColor = "#e9c27e";
    ctx.shadowBlur = 16;

    ctx.fillText(item.emoji, item.x, item.y + bob);

    ctx.shadowBlur = 0;
  });
}

function drawPlayer() {
  const x = player.x;
  const y = player.y;
  const bob = player.moving ? Math.sin(player.frame / 3) * 2 : 0;

  // Shadow
  ctx.fillStyle = "rgba(0,0,0,.4)";
  ctx.fillRect(x - 13, y + 10, 27, 7);

  // Boots
  ctx.fillStyle = "#30202b";
  ctx.fillRect(x - 10, y + 9 + bob, 8, 8);
  ctx.fillRect(x + 3, y + 9 - bob, 8, 8);

  // Coat
  ctx.fillStyle = "#72506a";
  ctx.fillRect(x - 12, y - 6 + bob, 25, 20);

  ctx.fillStyle = "#a17b86";
  ctx.fillRect(x - 8, y - 5 + bob, 17, 12);

  // Hair
  ctx.fillStyle = "#34212b";
  ctx.fillRect(x - 12, y - 24 + bob, 25, 22);

  // Face
  ctx.fillStyle = "#e8b99a";
  ctx.fillRect(x - 8, y - 19 + bob, 17, 15);

  // Hair details
  ctx.fillStyle = "#34212b";
  ctx.fillRect(x - 12, y - 24 + bob, 25, 6);
  ctx.fillRect(x - 12, y - 15 + bob, 5, 12);

  // Ribbon
  ctx.fillStyle = "#bd7889";
  ctx.fillRect(x + 5, y - 25 + bob, 7, 6);

  // Eyes
  ctx.fillStyle = "#38232a";
  ctx.fillRect(x - 5, y - 13 + bob, 2, 2);
  ctx.fillRect(x + 4, y - 13 + bob, 2, 2);
}

function drawRain() {
  ctx.strokeStyle = "rgba(185,205,225,.28)";
  ctx.lineWidth = 1;

  for (let i = 0; i < 75; i++) {
    const x = (i * 137 + Date.now() * .12) % W;
    const y = (i * 83 + Date.now() * .28) % H;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 10);
    ctx.stroke();
  }
}

function updatePlayer() {
  let dx = 0;
  let dy = 0;

  if (keys.ArrowUp || keys.w) {
    dy = -1;
    player.direction = "up";
  }

  if (keys.ArrowDown || keys.s) {
    dy = 1;
    player.direction = "down";
  }

  if (keys.ArrowLeft || keys.a) {
    dx = -1;
    player.direction = "left";
  }

  if (keys.ArrowRight || keys.d) {
    dx = 1;
    player.direction = "right";
  }

  player.moving = dx !== 0 || dy !== 0;

  if (player.moving) {
    const length = Math.hypot(dx, dy);

    dx = dx / length * player.speed;
    dy = dy / length * player.speed;

    if (!blocked(player.x + dx, player.y)) {
      player.x += dx;
    }

    if (!blocked(player.x, player.y + dy)) {
      player.y += dy;
    }

    player.frame++;
  }
}

function nearbyItem() {
  return items.find(item =>
    !item.found &&
    Math.hypot(player.x - item.x, player.y - item.y) < 55
  );
}

function interact() {
  const item = nearbyItem();

  if (!item) {
    setMessage("There is nothing nearby to collect. Keep exploring!");
    return;
  }

  item.found = true;
  journal.push(item);

  setMessage("You discovered: " + item.name + "! ✨");

  updateInventory();
}

function setMessage(text) {
  message = text;
  dialogueText.textContent = text;
}

function updateInventory() {
  const found = journal.length;

  questCount.textContent = found + " / 3";

  if (found === 3) {
    questText.textContent = "All treasures found! The night remembers you.";
  } else {
    questText.textContent = "Find the hidden treasures around the street.";
  }

  if (found === 0) {
    inventoryItems.innerHTML =
      '<span class="empty">Your pockets are empty...</span>';
    return;
  }

  inventoryItems.innerHTML = journal.map(item =>
    `<span class="inventory-item">${item.emoji} ${item.name}</span>`
  ).join("");
}

function drawHint() {
  const item = nearbyItem();

  interactionHint.textContent = item
    ? "SPACE : Collect " + item.name
    : "WASD / ARROWS : Move  •  SPACE : Interact";
}

function gameLoop() {
  updatePlayer();

  ctx.clearRect(0, 0, W, H);

  drawGround();
  drawTrees();
  drawLanterns();
  drawItems();
  drawPlayer();
  drawRain();

  drawHint();

  requestAnimationFrame(gameLoop);
}

window.addEventListener("keydown", event => {
  const key = event.key.length === 1
    ? event.key.toLowerCase()
    : event.key;

  if (
    ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(event.key)
  ) {
    event.preventDefault();
  }

  keys[key] = true;

  if (event.code === "Space" && !event.repeat) {
    interact();
  }

  if (event.key === "Escape") {
    modal.classList.add("hidden");
  }
});

window.addEventListener("keyup", event => {
  const key = event.key.length === 1
    ? event.key.toLowerCase()
    : event.key;

  keys[key] = false;
});

document.getElementById("journalBtn").addEventListener("click", () => {
  if (journal.length === 0) {
    journalEntries.innerHTML =
      "<p class='journal-entry'>Your story is waiting to begin...</p>";
  } else {
    journalEntries.innerHTML = journal.map(item =>
      `<div class="journal-entry">${item.emoji} <strong>${item.name}</strong><p>A little treasure discovered during your midnight adventure.</p></div>`
    ).join("");
  }

  modal.classList.remove("hidden");
});

document.getElementById("closeJournal").addEventListener("click", () => {
  modal.classList.add("hidden");
});

canvas.addEventListener("click", () => {
  canvas.focus();
});

updateInventory();
gameLoop();
