
const scenes = {
  bookshop: {
    title: "The Bookshop",
    number: "LOCATION 01",
    description: "A little shop full of forgotten stories.",
    weather: "🕯️ Warm and quiet",
    className: "scene-bookshop",
    objects: [
      {
        id: "book",
        emoji: "📖",
        name: "Old Book",
        x: 25,
        y: 58,
        message: "You found an old book. Someone wrote inside: The best stories are the ones we live."
      },
      {
        id: "key",
        emoji: "🗝️",
        name: "Golden Key",
        x: 76,
        y: 43,
        message: "A tiny golden key! I wonder which door it belongs to..."
      }
    ]
  },

  street: {
    title: "The Old Street",
    number: "LOCATION 02",
    description: "Rain falls softly on the empty streets.",
    weather: "🌧️ Rainy night",
    className: "scene-street",
    objects: [
      {
        id: "umbrella",
        emoji: "☂️",
        name: "Lost Umbrella",
        x: 25,
        y: 62,
        message: "A forgotten umbrella. Perhaps someone will come back for it."
      },
      {
        id: "letter",
        emoji: "💌",
        name: "Little Letter",
        x: 75,
        y: 53,
        message: "A letter addressed to nobody. It says: I hope you find your way home."
      }
    ]
  },

  cafe: {
    title: "The Little Café",
    number: "LOCATION 03",
    description: "Coffee, old jazz and warm little lights.",
    weather: "☕ Cozy evening",
    className: "scene-cafe",
    objects: [
      {
        id: "coffee",
        emoji: "☕",
        name: "Warm Coffee",
        x: 27,
        y: 59,
        message: "A cup of coffee, still warm. The perfect companion for a long night."
      },
      {
        id: "vinyl",
        emoji: "🎵",
        name: "Old Record",
        x: 75,
        y: 58,
        message: "An old jazz record. Its label reads: For rainy evenings."
      }
    ]
  },

  garden: {
    title: "The Secret Garden",
    number: "LOCATION 04",
    description: "A quiet garden hidden behind the old shop.",
    weather: "🌙 Moonlit night",
    className: "scene-garden",
    objects: [
      {
        id: "flower",
        emoji: "🌷",
        name: "Moonflower",
        x: 25,
        y: 62,
        message: "A little flower that opens under the moonlight. How lovely."
      },
      {
        id: "star",
        emoji: "⭐",
        name: "Fallen Star",
        x: 75,
        y: 42,
        message: "You found a tiny glowing star. Make a wish!"
      }
    ]
  }
};

// Page elements
const scene = document.getElementById("scene");
const hotspots = document.getElementById("hotspots");
const sceneTitle = document.getElementById("sceneTitle");
const sceneNumber = document.getElementById("sceneNumber");
const sceneDescription = document.getElementById("sceneDescription");
const weather = document.getElementById("weather");
const dialogueText = document.getElementById("dialogueText");
const inventory = document.getElementById("inventory");
const itemCount = document.getElementById("itemCount");

const journalModal = document.getElementById("journalModal");
const journalEntries = document.getElementById("journalEntries");

let foundItems = [];

// Load saved progress
try {
  const saved = JSON.parse(
    localStorage.getItem("midnightFoundItems") || "[]"
  );

  if (Array.isArray(saved)) {
    foundItems = saved;
  }
} catch (error) {
  foundItems = [];
}

// Show a message
function showMessage(message) {
  dialogueText.textContent = message;
}

// Update collection
function renderInventory() {
  const allObjects = Object.values(scenes).flatMap(
    current => current.objects
  );

  const collected = allObjects.filter(
    item => foundItems.includes(item.id)
  );

  itemCount.textContent = collected.length;

  if (collected.length === 0) {
    inventory.innerHTML =
      '<span class="empty-inventory">Your pockets are waiting for little treasures...</span>';
    return;
  }

  inventory.innerHTML = collected.map(item =>
    `<span class="inventory-item">${item.emoji} ${item.name}</span>`
  ).join("");
}

// Collect an object
function collectItem(item) {
  if (foundItems.includes(item.id)) {
    showMessage("You've already discovered this little treasure. ✨");
    return;
  }

  foundItems.push(item.id);

  try {
    localStorage.setItem(
      "midnightFoundItems",
      JSON.stringify(foundItems)
    );
  } catch (error) {
    // Progress will work during this session.
  }

  showMessage(item.message);
  renderInventory();

  const button = hotspots.querySelector(
    `[aria-label="${item.name}"]`
  );

  if (button) {
    button.classList.add("collected");
    button.style.opacity = "0.45";
  }

  if (foundItems.length === 8) {
    showMessage(
      "You found all eight treasures! The night will remember you. ✨"
    );
  }
}

// Enter a location
function enterScene(sceneId) {
  const data = scenes[sceneId];

  if (!data) return;

  scene.className = "scene " + data.className;

  sceneTitle.textContent = data.title;
  sceneNumber.textContent = data.number;
  sceneDescription.textContent = data.description;
  weather.textContent = data.weather;

  hotspots.innerHTML = "";

  data.objects.forEach(item => {
    const button = document.createElement("button");

    button.className = "hotspot";
    button.textContent = item.emoji;

    button.style.left = item.x + "%";
    button.style.top = item.y + "%";

    button.setAttribute("aria-label", item.name);
    button.title = item.name;

    if (foundItems.includes(item.id)) {
      button.style.opacity = "0.45";
    }

    button.addEventListener("click", () => {
      collectItem(item);
    });

    hotspots.appendChild(button);
  });

  document.querySelectorAll(".location").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.scene === sceneId
    );
  });

  showMessage(
    data.title + " welcomes you. Take a look around..."
  );
}

// Travel buttons
document.querySelectorAll(".location").forEach(button => {
  button.addEventListener("click", () => {
    enterScene(button.dataset.scene);
  });
});

// Open journal
document.getElementById("journalBtn").addEventListener("click", () => {
  const allObjects = Object.values(scenes).flatMap(
    current => current.objects
  );

  const collected = allObjects.filter(
    item => foundItems.includes(item.id)
  );

  if (collected.length === 0) {
    journalEntries.innerHTML =
      '<p class="journal-entry">Your adventure is just beginning. Go explore!</p>';
  } else {
    journalEntries.innerHTML = collected.map(item =>
      `<div class="journal-entry">
        <strong>${item.emoji} ${item.name}</strong>
        <p>${item.message}</p>
      </div>`
    ).join("");
  }

  journalModal.classList.remove("hidden");
});

// Close journal
document.getElementById("closeJournal").addEventListener("click", () => {
  journalModal.classList.add("hidden");
});

journalModal.addEventListener("click", event => {
  if (event.target === journalModal) {
    journalModal.classList.add("hidden");
  }
});

// Start game
renderInventory();
enterScene("bookshop");
