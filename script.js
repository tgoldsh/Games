const gamesGrid = document.querySelector("#games-grid");
const filterButtons = document.querySelector("#filter-buttons");
const themeToggle = document.querySelector("#theme-toggle");
const themeLabel = document.querySelector(".theme-label");

const categoryOrder = [
  "מחלקות ועצמים",
  "מערכים ומטריצות",
  "שרשרת חוליות",
  "מחסניות ותורים",
  "עצים בינאריים",
  "סיבוכיות אלגוריתמים",
  "פעילות פתיחת שנה",
];

let games = [];
let activeCategory = "הכל";

function getInitialTheme() {
  const storedTheme = localStorage.getItem("games-portal-theme");

  if (storedTheme === "dark" || storedTheme === "light") {
    return storedTheme;
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("is-dark", isDark);
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute(
    "aria-label",
    isDark ? "הפעלת מצב בהיר" : "הפעלת מצב כהה",
  );
  themeLabel.textContent = isDark ? "מצב בהיר" : "מצב כהה";
  localStorage.setItem("games-portal-theme", theme);
}

async function loadGames() {
  try {
    const response = await fetch("games.json");

    if (!response.ok) {
      throw new Error(`Unable to load games.json (${response.status})`);
    }

    games = await response.json();
    renderFilters(games);
    renderGames(games);
  } catch (error) {
    gamesGrid.innerHTML = `
      <div class="error-state">
        לא ניתן לטעון את רשימת המשחקים. הפעילו שרת מקומי ונסו שוב.
      </div>
    `;
    console.error(error);
  }
}

function getCategories(gameList) {
  const categories = [...new Set(gameList.map((game) => game.category))];
  categories.sort((first, second) => {
    const firstIndex = categoryOrder.indexOf(first);
    const secondIndex = categoryOrder.indexOf(second);

    if (firstIndex === -1 && secondIndex === -1) {
      return first.localeCompare(second, "he");
    }

    if (firstIndex === -1) {
      return 1;
    }

    if (secondIndex === -1) {
      return -1;
    }

    return firstIndex - secondIndex;
  });

  return ["הכל", ...categories];
}

function renderFilters(gameList) {
  const categories = getCategories(gameList);

  filterButtons.innerHTML = categories
    .map(
      (category) => `
        <button
          class="filter-button${category === activeCategory ? " is-active" : ""}"
          type="button"
          data-category="${category}"
          aria-pressed="${category === activeCategory}"
        >
          ${category}
        </button>
      `,
    )
    .join("");
}

function renderGames(gameList) {
  const filteredGames =
    activeCategory === "הכל"
      ? gameList
      : gameList.filter((game) => game.category === activeCategory);

  if (filteredGames.length === 0) {
    gamesGrid.innerHTML = `<div class="empty-state">לא נמצאו משחקים בקטגוריה הזו.</div>`;
    return;
  }

  gamesGrid.innerHTML = filteredGames.map(createGameCard).join("");
}

function createGameCard(game) {
  return `
    <a class="game-card" href="${game.url}" target="_blank" rel="noopener noreferrer">
      <article class="card-content">
        <div class="thumb-wrap">
          <img
            class="game-thumb"
            src="${game.thumbnail}"
            alt=""
            loading="lazy"
            onerror="this.classList.add('is-placeholder')"
          />
        </div>
        <div class="game-info">
          <p class="game-category">${game.category}</p>
          <h2 class="game-title">${game.title}</h2>
          <p class="game-creationData">${game.creationData}</p> 
          <p class="game-description">${game.description}</p> 
        </div>
      </article>
    </a>
  `;
}



filterButtons.addEventListener("click", (event) => {
  const button = event.target.closest(".filter-button");

  if (!button) {
    return;
  }

  activeCategory = button.dataset.category;
  renderFilters(games);
  renderGames(games);
});

themeToggle.addEventListener("click", () => {
  const nextTheme = document.body.classList.contains("is-dark")
    ? "light"
    : "dark";
  applyTheme(nextTheme);
});

applyTheme(getInitialTheme());
loadGames();
