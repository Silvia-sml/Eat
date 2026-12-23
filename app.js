const sets = {
  category: ["starter", "main", "dessert", "snacks"],
  protein: ["beef", "lamb", "pork", "chicken", "fish", "seafood", "egg"],
  cookingMethod: ["stir-fry", "fry", "steam", "grill", "boil", "stew", "others"],
  cuisine: ["chinese", "japanese", "thai", "korean", "italian", "dutch", "spanish"]
};

const flags = {
  Chinese: "🇨🇳",
  Japanese: "🇯🇵",
  Thai: "🇹🇭",
  Korean: "🇰🇷",
  Italian: "🇮🇹",
  Dutch: "🇳🇱",
  Spanish: "🇪🇸"
};

const defaultState = () => ({
  category: [],
  protein: [],
  cookingMethod: [],
  cuisine: [],
  veggie: false,
  carbo: false,
  time: "all"
});

let state = defaultState();

const $ = selector => document.querySelector(selector);
const norm = value => value.toLowerCase();

function makeFilters() {
  const filters = $("#filters");
  filters.innerHTML = "";

  for (const [key, options] of Object.entries(sets)) {
    const group = document.createElement("div");
    group.className = "group";

    const title = key === "cookingMethod"
      ? "Cooking method"
      : key[0].toUpperCase() + key.slice(1);

    group.innerHTML = `<h2>${title}</h2><div class="chips"></div>`;

    const chips = group.querySelector(".chips");

    for (const option of options) {
      const button = document.createElement("button");
      button.className = "chip";
      button.type = "button";
      button.textContent = option;
      button.setAttribute("aria-pressed", "false");

      button.addEventListener("click", () => {
        const selected = state[key];
        const index = selected.indexOf(option);

        if (index === -1) {
          selected.push(option);
        } else {
          selected.splice(index, 1);
        }

        button.setAttribute("aria-pressed", String(index === -1));
        render();
      });

      chips.append(button);
    }

    filters.append(group);
  }

  for (const key of ["veggie", "carbo"]) {
    const label = document.createElement("label");
    label.className = "toggle-filter";
    label.innerHTML = `
      <span>${key}</span>
      <input type="checkbox" aria-label="${key}">
    `;

    const input = label.querySelector("input");
    input.checked = state[key];

    input.addEventListener("change", () => {
      state[key] = input.checked;
      render();
    });

    filters.append(label);
  }

  const timeGroup = document.createElement("div");
  timeGroup.className = "group";
  timeGroup.innerHTML = '<h2>Cooking time</h2><div class="chips"></div>';

  const timeChips = timeGroup.querySelector(".chips");

  for (const option of ["≤15 min", "≤45 min", "≤90 min", "all"]) {
    const button = document.createElement("button");
    button.className = "chip";
    button.type = "button";
    button.textContent = option;
    button.setAttribute("aria-pressed", String(option === state.time));

    button.addEventListener("click", () => {
      state.time = option;

      timeChips.querySelectorAll("button").forEach(chip => {
        chip.setAttribute("aria-pressed", String(chip === button));
      });

      render();
    });

    timeChips.append(button);
  }

  filters.append(timeGroup);

  const clearButton = document.createElement("button");
  clearButton.className = "clear";
  clearButton.type = "button";
  clearButton.textContent = "clear filters";

  clearButton.addEventListener("click", () => {
    state = defaultState();
    makeFilters();
    render();
  });

  filters.append(clearButton);
}

function isVeggie(dish) {
  return dish.veggie === true && dish.protein.length === 0;
}

function dishCard(dish) {
  const card = document.createElement("article");
  card.className = "dish";

  const photo = document.createElement("div");
  photo.className = "photo";

  const image = document.createElement("img");
  image.src = `./${dish.photo}`;
  image.alt = dish.name;

  image.addEventListener("error", () => {
    image.remove();
    photo.textContent = "photo coming soon";
  }, { once: true });

  photo.append(image);

  const info = document.createElement("div");
  info.className = "dish-info";

  const name = document.createElement("h3");
  name.textContent = dish.name;

  const meta = document.createElement("div");
  meta.className = "meta";

  const method = document.createTextNode(
    `${dish.cookingMethod} · ${dish.cookingTime} min `
  );

  const flag = document.createElement("span");
  flag.textContent = flags[dish.cuisine] || "";
  flag.setAttribute("role", "img");
  flag.setAttribute("aria-label", dish.cuisine);

  meta.append(method, flag);
  info.append(name, meta);

  if (isVeggie(dish)) {
    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = "veggie";
    info.append(badge);
  }

  card.append(photo, info);
  return card;
}

function matchesFilters(dish) {
  const categoryMatches =
    state.category.length === 0 ||
    state.category.includes(norm(dish.category));

  const proteinMatches =
    state.protein.length === 0 ||
    dish.protein.some(protein => state.protein.includes(norm(protein)));

  const methodMatches =
    state.cookingMethod.length === 0 ||
    state.cookingMethod.includes(norm(dish.cookingMethod));

  const cuisineMatches =
    state.cuisine.length === 0 ||
    state.cuisine.includes(norm(dish.cuisine));

  const veggieMatches =
    !state.veggie || isVeggie(dish);

  const carboMatches =
    !state.carbo || dish.carbo === true;

  const timeLimit = state.time === "all"
    ? Infinity
    : Number.parseInt(state.time, 10);

  const timeMatches = dish.cookingTime <= timeLimit;

  return categoryMatches &&
    proteinMatches &&
    methodMatches &&
    cuisineMatches &&
    veggieMatches &&
    carboMatches &&
    timeMatches;
}

function render() {
  const results = dishes.filter(matchesFilters);
  const grid = $("#dish-grid");

  $("#count").textContent =
    `${results.length} ${results.length === 1 ? "dish" : "dishes"}`;

  grid.replaceChildren();

  if (results.length === 0) {
    const empty = document.createElement("p");
    empty.textContent = "No dishes match. Try clearing filters.";
    grid.append(empty);
    return;
  }

  for (const dish of results) {
    grid.append(dishCard(dish));
  }
}

function showScreen(screenId) {
  document.querySelectorAll(".screen").forEach(screen => {
    screen.classList.toggle("active", screen.id === screenId);
  });

  document.querySelectorAll("nav button").forEach(button => {
    if (button.dataset.screen === screenId) {
      button.setAttribute("aria-current", "page");
    } else {
      button.removeAttribute("aria-current");
    }
  });
}

document.querySelectorAll("nav button").forEach(button => {
  button.addEventListener("click", () => {
    showScreen(button.dataset.screen);
  });
});

const categorySelect = $("#roulette-category");
const rouletteStage = $("#roulette-stage");
const rouletteActions = $("#roulette-actions");
const announcement = $("#announce");

let drawInProgress = false;
let currentPick = null;

function clearRoulette() {
  currentPick = null;
  rouletteStage.replaceChildren();
  rouletteActions.replaceChildren();
}

function showDrawButton() {
  rouletteActions.className = "actions";
  rouletteActions.innerHTML = '<button class="action" type="button">em</button>';
  rouletteActions.querySelector("button").addEventListener("click", draw);
}

function draw() {
  if (drawInProgress) return;

  const category = categorySelect.value;
  const pool = dishes.filter(dish =>
    category === "all" || norm(dish.category) === category
  );

  if (pool.length === 0) {
    rouletteStage.textContent = dishes.length
      ? "No dishes in this category. Choose all or another category."
      : "Add dishes to dishes.js first.";

    rouletteActions.replaceChildren();
    return;
  }

  drawInProgress = true;

  currentPick = pool[Math.floor(Math.random() * pool.length)];
  rouletteStage.replaceChildren();

  const carousel = document.createElement("div");
  carousel.className = "carousel";

  const card = dishCard(currentPick);
  card.classList.add("roulette-card");
  carousel.append(card);
  rouletteStage.append(carousel);

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (reducedMotion) {
    finishReveal();
  } else {
    const animation = card.animate(
      [
        { transform: "translateX(64px)", opacity: 0.65 },
        { transform: "translateX(0)", opacity: 1 }
      ],
      {
        duration: 500,
        easing: "ease-out"
      }
    );

    animation.finished
      .catch(() => {})
      .then(finishReveal);
  }
}

function finishReveal() {
  if (!currentPick) {
    drawInProgress = false;
    return;
  }

  announcement.textContent = `Picked ${currentPick.name}`;
  rouletteActions.className = "actions";
  rouletteActions.innerHTML = `
    <button class="action" type="button">emm</button>
    <button class="action" type="button">lekker</button>
  `;

  rouletteActions.children[0].addEventListener("click", draw);

  rouletteActions.children[1].addEventListener("click", () => {
    // Confirmation keeps the current pick visible and saves nothing.
  });

  drawInProgress = false;
}

categorySelect.addEventListener("change", () => {
  clearRoulette();

  if (categorySelect.value === "all") {
    showDrawButton();
  } else {
    showDrawButton();
  }

  announcement.textContent = "";
});

makeFilters();
render();
showDrawButton();