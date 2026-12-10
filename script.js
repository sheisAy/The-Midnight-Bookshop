
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const W = 640;
const H = 400;
const TILE = 32;

ctx.imageSmoothingEnabled = false;

const map = [
  "####################",
  "#..................#",
  "#..T.......T.......#",
  "#..................#",
  "#.....####.........#",
  "#.....#..#....T....#",
  "#.....#..#.........#",
  "#.....####.........#",
  "#..........T.......#",
  "#..................#",
  "#..T...............#",
  "####################"
];

const player = {
  x: 90,
  y: 90,
  speed: 2.2,
  direction: "down",
  moving: false,
  frame: 0
};

const keys = {};
const touch = {};

let inventory = [];
let message = "A quiet night. The little bookshop is waiting for you.";

const items = [
  { x: 210, y: 110, emoji: "🗝️", name: "Golden Key", found: false },
  { x: 430, y: 240, emoji: "📖", name: "Old Book", found: false },
  { x: 550, y: 105, emoji: "⭐", name: "Fallen Star", found: false },
  { x: 150, y: 305, emoji: "🌷", name: "Moonflower", found: false },
  { x: 350, y: 310, emoji: "💌", name: "Secret Letter", found: false },
  { x: 500, y: 300, emoji: "☕", name: "Warm Coffee", found: false }
];

const locations = {
  street: {
    name: "The Old Street",
    message: "The rain has stopped. The town is sleeping..."
  },
  bookshop: {
    name: "The Midnight Bookshop",
    message: "Thousands of stories are waiting on these shelves."
  },
  cafe: {
    name: "The Little Café",
    message: "The smell of coffee and old jazz fills the air."
  },
  garden: {
    name: "The Secret Garden",
    message: "Flowers bloom under the silver moon."
  }
};

let currentLocation = "street";
let dialogueOpen = false;
let currentNPC = null;

const locationName = document.getElementById("locationName");
const clock = document.getElementById("clock");
const itemCount = document.getElementById("itemCount");
const storyText = document.getElementById("storyText");
const hint = document.getElementById("hint");
const inventoryBox = document.getElementById("inventory");

const dialogue = document.getElementById("dialogue");
const speaker = document.getElementById("speaker");
const dialogueText = document.getElementById("dialogueText");

const journalModal = document.getElementById("journalModal");
const journalText = document.getElementById("journalText");
const journalItems = document.getElementById("journalItems");

// Random number helper
function random(min, max) {
  return Math.random() * (max - min) + min;
}

// Map collision
function isWall(x, y) {
  const col = Math.floor(x / TILE);
  const row = Math.floor(y / TILE);

  if (row < 0 || row >= map.length) return true;
  if (col < 0 || col >= map[row].length) return true;

  return map[row][col] === "#" || map[row][col] === "T";
}

function canMove(x, y) {
  const r = 9;

  return (
    !isWall(x - r, y - r) &&
    !isWall(x + r, y - r) &&
    !isWall(x - r, y + r) &&
    !isWall(x + r, y + r)
  );
}

// Draw map
function drawMap() {
  for (let row = 0; row < map.length; row++) {
    for (let col = 0; col < map[row].length; col++) {
      const x = col * TILE;
      const y = row * TILE;
      const tile = map[row][col];

      if (tile === "#") {
        ctx.fillStyle = "#342d39";
      } else {
        ctx.fillStyle = (row + col) % 2 === 0
          ? "#65515a"
          : "#594650";
      }

      ctx.fillRect(x, y, TILE, TILE);

      if (tile === ".") {
        ctx.fillStyle = "rgba(255,255,255,.07)";
        ctx.fillRect(x + 5, y + 7, 3, 3);

        ctx.fillStyle = "rgba(20,10,20,.13)";
        ctx.fillRect(x + 21, y + 23, 4, 2);
      }

      if (tile === "#") {
        ctx.fillStyle = "#574252";
        ctx.fillRect(x + 3, y + 4, 25, 5);

        ctx.fillStyle = "#1e1924";
        ctx.fillRect(x + 4, y + 26, 26, 4);
      }
    }
  }
}

// Trees
function drawTrees() {
  for (let row = 0; row < map.length; row++) {
    for (let col = 0; col < map[row].length; col++) {
      if (map[row][col] !== "T") continue;

      const x = col * TILE + 16;
      const y = row * TILE + 16;

      ctx.fillStyle = "#49332d";
      ctx.fillRect(x - 4, y + 4, 8, 16);

      ctx.fillStyle = "#263c35";
      ctx.fillRect(x - 14, y - 10, 28, 22);

      ctx.fillStyle = "#385642";
      ctx.fillRect(x - 10, y - 17, 20, 17);

      ctx.fillStyle = "#6b8155";
      ctx.fillRect(x - 5, y - 12, 6, 5);
    }
  }
}

// Lanterns
function drawLanterns() {
  const lanterns = [
    [80, 175],
    [290, 75],
    [510, 185],
    [380, 345]
  ];

  lanterns.forEach(([x, y]) => {
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 45);

    glow.addColorStop(0, "rgba(255,194,111,.25)");
    glow.addColorStop(1, "rgba(255,194,111,0)");

    ctx.fillStyle = glow;
    ctx.fillRect(x - 45, y - 45, 90, 90);

    ctx.fillStyle = "#60432e";
    ctx.fillRect(x - 3, y - 15, 6, 17);

    ctx.fillStyle = "#ffd28c";
    ctx.fillRect(x - 4, y - 15, 8, 8);
  });
}

// Decorative windows
function drawWindows() {
  const windows = [
    [120, 45],
    [500, 45],
    [65, 340],
    [575, 340]
  ];

  windows.forEach(([x, y]) => {
    ctx.fillStyle = "#49343b";
    ctx.fillRect(x - 12, y - 13, 24, 28);

    ctx.fillStyle = "#e9b46f";
    ctx.fillRect(x - 8, y - 9, 16, 20);

    ctx.fillStyle = "#78523e";
    ctx.fillRect(x - 2, y - 9, 4, 20);
    ctx.fillRect(x - 8, y - 1, 16, 3);
  });
}

// Draw collectibles
function drawItems() {
  items.forEach(item => {
    if (item.found) return;

    const bob = Math.sin(Date.now() / 250 + item.x) * 3;

    ctx.font = "22px serif";
    ctx.textAlign = "center";
    ctx.shadowColor = "#e9c27e";
    ctx.shadowBlur = 12;

    ctx.fillText(item.emoji, item.x, item.y + bob);

    ctx.shadowBlur = 0;
  });
}

// Character
function drawPlayer() {
  const x = player.x;
  const y = player.y;
  const bob = player.moving
    ? Math.sin(player.frame / 3) * 2
    : 0;

  // Shadow
  ctx.fillStyle = "rgba(0,0,0,.4)";
  ctx.fillRect(x - 10, y + 10, 21, 5);

  // Boots
  ctx.fillStyle = "#30202a";
  ctx.fillRect(x - 8, y + 7 + bob, 6, 7);
  ctx.fillRect(x + 2, y + 7 - bob, 6, 7);

  // Coat
  ctx.fillStyle = "#79546e";
  ctx.fillRect(x - 10, y - 8 + bob, 20, 17);

  ctx.fillStyle = "#c29a89";
  ctx.fillRect(x - 2, y - 6 + bob, 4, 12);

  // Hair
  ctx.fillStyle = "#34212a";
  ctx.fillRect(x - 10, y - 23 + bob, 20, 19);

  // Face
  ctx.fillStyle = "#edc0a0";
  ctx.fillRect(x - 7, y - 17 + bob, 14, 12);

  // Hair top
  ctx.fillStyle = "#34212a";
  ctx.fillRect(x - 10, y - 24 + bob, 20, 7);

  // Eyes
  ctx.fillStyle = "#38232a";
  ctx.fillRect(x - 4, y - 12 + bob, 2, 2);
  ctx.fillRect(x + 3, y - 12 + bob, 2, 2);

  // Ribbon
  ctx.fillStyle = "#c47b96";
  ctx.fillRect(x + 5, y - 25 + bob, 7, 5);
}

// Rain
function drawRain() {
  ctx.strokeStyle = "rgba(195,210,230,.22)";
  ctx.lineWidth = 1;

  for (let i = 0; i < 55; i++) {
    const x = (i * 97 + Date.now() * .08) % W;
    const y = (i * 67 + Date.now() * .17) % H;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y + 8);
    ctx.stroke();
  }
}

// Movement
function updatePlayer() {
  let dx = 0;
  let dy = 0;

  if (keys.ArrowUp || keys.w || touch.up) dy--;
  if (keys.ArrowDown || keys.s || touch.down) dy++;
  if (keys.ArrowLeft || keys.a || touch.left) dx--;
  if (keys.ArrowRight || keys.d || touch.right) dx++;

  player.moving = dx !== 0 || dy !== 0;

  if (!player.moving) return;

  if (Math.abs(dx) > 0) {
    player.direction = dx < 0 ? "left" : "right";
  } else {
    player.direction = dy < 0 ? "up" : "down";
  }

  const length = Math.hypot(dx, dy);

  dx = dx / length * player.speed;
  dy = dy / length * player.speed;

  if (canMove(player.x + dx, player.y)) {
    player.x += dx;
  }

  if (canMove(player.x, player.y + dy)) {
    player.y += dy;
  }

  player.frame++;
}

// Find nearby item
function nearbyItem() {
  return items.find(item =>
    !item.found &&
    Math.hypot(player.x - item.x, player.y - item.y) < 38
  );
}

// Interaction
function interact() {
  if (dialogueOpen) {
    closeDialogue();
    return;
  }

  const item = nearbyItem();

  if (item) {
    item.found = true;
    inventory.push(item);

    setStory("You found " + item.name + "! ✨");
    updateInventory();
    return;
  }

  setStory("The night is quiet. Keep exploring...");
}

function setStory(text) {
  message = text;
  storyText.textContent = text;
}

// Update inventory
function updateInventory() {
  itemCount.textContent = inventory.length + " / " + items.length;

  if (inventory.length === 0) {
    inventoryBox.innerHTML =
      '<span class="empty">Nothing found yet...</span>';
    return;
  }

  inventoryBox.innerHTML = inventory.map(item =>
    `<span class="inventory-item">${item.emoji} ${item.name}</span>`
  ).join("");
}

// Dialogue
function openDialogue(name, text) {
  dialogueOpen = true;

  speaker.textContent = name;
  dialogueText.textContent = text;

  dialogue.classList.remove("hidden");
}

function closeDialogue() {
  dialogueOpen = false;
  dialogue.classList.add("hidden");
}

// Hint
function updateHint() {
  const item = nearbyItem();

  hint.textContent = item
    ? "SPACE / E : Collect " + item.name
    : "WASD / ARROWS : Move  •  E / SPACE : Interact";
}

// Clock
function updateClock() {
  const seconds = Math.floor(Date.now() / 1000);
  const minutes = 45 + Math.floor(seconds / 60) % 15;

  clock.textContent = "11:" + String(minutes).padStart(2, "0") + " PM";
}

// Render
function render() {
  ctx.clearRect(0, 0, W, H);

  drawMap();
  drawWindows();
  drawTrees();
  drawLanterns();
  drawItems();
  drawPlayer();
  drawRain();

  updateHint();
  updateClock();
}

// Game loop
function loop() {
  if (!dialogueOpen) {
    updatePlayer();
  }

  render();
  requestAnimationFrame(loop);
}

// Keyboard controls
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

  if (
    (event.code === "Space" || key === "e") &&
    !event.repeat
  ) {
    interact();
  }

  if (event.key === "Escape") {
    closeDialogue();
    journalModal.classList.add("hidden");
  }
});

window.addEventListener("keyup", event => {
  const key = event.key.length === 1
    ? event.key.toLowerCase()
    : event.key;

  keys[key] = false;
});

// Touch movement buttons
document.querySelectorAll("[data-dir]").forEach(button => {
  const direction = button.dataset.dir;

  button.addEventListener("pointerdown", event => {
    event.preventDefault();
    touch[direction] = true;

    if (button.setPointerCapture) {
      button.setPointerCapture(event.pointerId);
    }
  });

  function stopTouch() {
    touch[direction] = false;
  }

  button.addEventListener("pointerup", stopTouch);
  button.addEventListener("pointercancel", stopTouch);
  button.addEventListener("lostpointercapture", stopTouch);
  button.addEventListener("contextmenu", event => event.preventDefault());
});

// Touch interaction
document.getElementById("interactBtn").addEventListener(
  "pointerdown",
  event => {
    event.preventDefault();
    interact();
  }
);

// Journal
document.getElementById("journalBtn").addEventListener("click", () => {
  journalText.textContent = inventory.length
    ? "Look at all the little things you discovered tonight."
    : "Your story is just beginning. Go explore the town!";

  journalItems.innerHTML = inventory.map(item =>
    `<div class="journal-entry">${item.emoji} ${item.name}</div>`
  ).join("");

  journalModal.classList.remove("hidden");
});

document.getElementById("closeJournal").addEventListener("click", () => {
  journalModal.classList.add("hidden");
});

document.getElementById("closeDialogue").addEventListener("click", closeDialogue);

// Start game
updateInventory();
loop();
