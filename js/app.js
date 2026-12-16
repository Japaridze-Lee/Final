import { fetchGames, fetchGameDetails, fallbackGames } from "./api.js";
import {
    renderGames,
    renderWishlist,
    setStatus,
    openGameModal,
    closeGameModal
} from "./ui.js";

const STORAGE_KEYS = {
    users: "ygz_users",
    session: "ygz_session",
    wishlist: "ygz_wishlist"
};

class User {
    constructor({ name, email, password, createdAt = new Date().toISOString() }) {
        this.name = name.trim();
        this.email = email.trim().toLowerCase();
        this.password = password;
        this.createdAt = createdAt;
    }

    get firstName() {
        return this.name.split(/\s+/)[0];
    }
}

class GameStore {
    constructor() {
        this.games = [...fallbackGames];
        this.wishlist = this.read(STORAGE_KEYS.wishlist, []);
    }

    read(key, fallbackValue) {
        try {
            return JSON.parse(localStorage.getItem(key)) ?? fallbackValue;
        } catch {
            return fallbackValue;
        }
    }

    saveWishlist() {
        localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(this.wishlist));
    }

    addToWishlist(gameId) {
        if (!this.wishlist.includes(gameId)) {
            this.wishlist.push(gameId);
            this.saveWishlist();
        }
    }

    removeFromWishlist(gameId) {
        this.wishlist = this.wishlist.filter((id) => id !== gameId);
        this.saveWishlist();
    }

    toggleWishlist(gameId) {
        if (this.wishlist.includes(gameId)) {
            this.removeFromWishlist(gameId);
        } else {
            this.addToWishlist(gameId);
        }
    }

    getFiltered({ query = "", genre = "all", sort = "popular", favoritesOnly = false } = {}) {
        let results = this.games.filter((game) => {
            const matchesQuery = game.title.toLowerCase().includes(query.toLowerCase());
            const matchesGenre = genre === "all" || game.genre === genre;
            const matchesFavorites = !favoritesOnly || this.wishlist.includes(game.id);
            return matchesQuery && matchesGenre && matchesFavorites;
        });

        if (sort === "name") {
            results = [...results].sort((a, b) => a.title.localeCompare(b.title));
        }

        if (sort === "rating") {
            results = [...results].sort((a, b) => b.rating - a.rating);
        }

        return results;
    }
}

const gameStore = new GameStore();
let favoritesOnly = false;
let authMode = "register";

function readJSON(key, fallbackValue) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallbackValue;
    } catch {
        return fallbackValue;
    }
}

function getUsers() {
    return readJSON(STORAGE_KEYS.users, []);
}

function getSession() {
    return readJSON(STORAGE_KEYS.session, null);
}

function saveUsers(users) {
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
}

function showMessage(element, message, type = "error") {
    if (!element) return;
    element.textContent = message;
    element.dataset.state = type;
    element.hidden = !message;
}

function updateHeader() {
    const session = getSession();

    document.querySelectorAll(".signup-btn").forEach((link) => {
        if (session) {
            link.textContent = "My Account";
            link.href = "dashboard.html";
        }
    });
}

function requireSession() {
    const session = getSession();

    if (!session) {
        sessionStorage.setItem("ygz_return_to", "dashboard.html");
        window.location.replace("signup.html?mode=login");
        return null;
    }

    return session;
}

async function loadCatalog() {
    const grid = document.querySelector("#api-games");
    if (!grid) return;

    const status = document.querySelector("#catalog-status");
    setStatus(status, "Loading games from the game API…", "loading");
    grid.innerHTML = `
        <div class="game-loader" aria-label="Loading">
            <span></span><p>Loading game catalogue…</p>
        </div>
    `;

    try {
        const apiGames = await fetchGames();
        gameStore.games = [...fallbackGames, ...apiGames];
        setStatus(status, `Showing ${gameStore.games.length} games · Live API data loaded`, "success");
    } catch (error) {
        console.warn("The API is unavailable. The local catalogue will be used.", error);
        gameStore.games = [...fallbackGames];
        setStatus(status, "The game API is unavailable. Showing the built-in demo catalogue.", "warning");
    }

    updateCatalog();
}

function updateCatalog() {
    const grid = document.querySelector("#api-games");
    if (!grid) return;

    const filters = {
        query: document.querySelector("#game-search")?.value.trim() || "",
        genre: document.querySelector("#genre-filter")?.value || "all",
        sort: document.querySelector("#sort-games")?.value || "popular",
        favoritesOnly
    };

    const results = gameStore.getFiltered(filters);
    renderGames(grid, results, gameStore.wishlist);

    const count = document.querySelector("#wishlist-count");
    if (count) count.textContent = gameStore.wishlist.length;

    const status = document.querySelector("#catalog-status");
    if (status && status.dataset.state !== "loading") {
        status.textContent = favoritesOnly
            ? `${results.length} saved game(s)`
            : `${results.length} game(s) found`;
    }
}

function initCatalog() {
    const grid = document.querySelector("#api-games");
    if (!grid) return;

    loadCatalog();

    ["#game-search", "#genre-filter", "#sort-games"].forEach((selector) => {
        const control = document.querySelector(selector);
        control?.addEventListener("input", updateCatalog);
        control?.addEventListener("change", updateCatalog);
    });

    document.querySelector("#show-favorites")?.addEventListener("click", (event) => {
        favoritesOnly = !favoritesOnly;
        event.currentTarget.classList.toggle("active", favoritesOnly);
        event.currentTarget.innerHTML = favoritesOnly
            ? `♥ All games <span id="wishlist-count">${gameStore.wishlist.length}</span>`
            : `♡ Wishlist <span id="wishlist-count">${gameStore.wishlist.length}</span>`;
        updateCatalog();
    });

    // Event delegation: a single listener handles all generated game-card buttons.
    grid.addEventListener("click", handleGameAction);
    createGameModal();
}

async function handleGameAction(event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const game = gameStore.games.find((item) => item.id === button.dataset.id);
    if (!game) return;

    if (button.dataset.action === "wishlist") {
        gameStore.toggleWishlist(game.id);
        updateCatalog();
    }

    if (button.dataset.action === "details") {
        openGameModal(game);
        if (game.source === "api") {
            const description = document.querySelector("[data-modal-description]");
            const platform = document.querySelector("[data-modal-platform]");
            if (description) description.textContent = "Loading full game details…";
            try {
                // The second API request depends on the ID returned by the catalogue request.
                const details = await fetchGameDetails(game.id.replace("api-", ""));
                if (description) description.textContent = details.description || game.description;
                if (platform) platform.textContent = `${details.platform || game.platform} · ${details.developer || "Developer info unavailable"}`;
            } catch (error) {
                console.warn("Detailed game data could not be loaded:", error);
                if (description) description.textContent = game.description || "Full details are temporarily unavailable.";
            }
        }
    }
}

function createGameModal() {
    if (document.querySelector("#game-modal")) return;

    const modal = document.createElement("div");
    modal.id = "game-modal";
    modal.className = "game-modal";
    modal.hidden = true;
    modal.innerHTML = `
        <div class="modal-backdrop" data-close-modal></div>
        <section class="modal-panel" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <button class="modal-close" type="button" data-close-modal aria-label="Close">×</button>
            <img data-modal-image alt="" src="">
            <div class="modal-copy">
                <p class="eyebrow">GAME DETAILS</p>
                <h2 id="modal-title" data-modal-title></h2>
                <p data-modal-platform></p>
                <p data-modal-description></p>
            </div>
        </section>
    `;

    document.body.append(modal);

    // Event delegation handles both the backdrop and the close button.
    modal.addEventListener("click", (event) => {
        if (event.target.closest("[data-close-modal]")) closeGameModal();
    });
}

function initModalKeys() {
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeGameModal();
    });
}

function initAuth() {
    const form = document.querySelector("#auth-form");
    if (!form) return;

    if (new URLSearchParams(window.location.search).get("mode") === "login") {
        setAuthMode("login");
    }

    document.querySelectorAll("[data-auth-mode]").forEach((button) => {
        button.addEventListener("click", () => setAuthMode(button.dataset.authMode));
    });

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const name = form.querySelector('[name="username"]').value.trim();
        const email = form.querySelector('[name="email"]').value.trim().toLowerCase();
        const password = form.querySelector('[name="password"]').value;
        const confirmation = form.querySelector('[name="confirm_password"]').value;
        const error = document.querySelector("#auth-error");

        if (!email || !password || (authMode === "register" && !name)) {
            showMessage(error, "Please fill in all required fields.");
            return;
        }

        if (password.length < 8) {
            showMessage(error, "Password must contain at least 8 characters.");
            return;
        }

        const users = getUsers();

        if (authMode === "register") {
            if (password !== confirmation) {
                showMessage(error, "Passwords do not match.");
                return;
            }

            if (users.some((user) => user.email === email)) {
                showMessage(error, "An account with this email already exists. Please log in.");
                return;
            }

            const user = new User({ name, email, password });
            saveUsers([...users, user]);

            localStorage.setItem(STORAGE_KEYS.session, JSON.stringify({
                name: user.name,
                email: user.email,
                createdAt: user.createdAt
            }));
        } else {
            const user = users.find((item) => item.email === email && item.password === password);

            if (!user) {
                showMessage(error, "Email or password is incorrect.");
                return;
            }

            localStorage.setItem(STORAGE_KEYS.session, JSON.stringify({
                name: user.name,
                email: user.email,
                createdAt: user.createdAt
            }));
        }

        const destination = sessionStorage.getItem("ygz_return_to") || "dashboard.html";
        sessionStorage.removeItem("ygz_return_to");
        window.location.href = destination;
    });
}

function setAuthMode(mode) {
    authMode = mode;

    document.querySelectorAll("[data-auth-mode]").forEach((button) => {
        button.classList.toggle("active", button.dataset.authMode === mode);
    });

    const nameInput = document.querySelector('[name="username"]');
    const confirmationInput = document.querySelector('[name="confirm_password"]');

    if (nameInput) {
        nameInput.hidden = mode === "login";
        nameInput.required = mode === "register";
    }

    if (confirmationInput) {
        confirmationInput.hidden = mode === "login";
        confirmationInput.required = mode === "register";
    }

    const submit = document.querySelector("#auth-submit");
    if (submit) submit.textContent = mode === "login" ? "Log In" : "Create Account";

    const title = document.querySelector(".signup-box h2");
    if (title) title.textContent = mode === "login" ? "Welcome Back" : "Create Your Game Zone Account";

    showMessage(document.querySelector("#auth-error"), "");
}

function initDashboard() {
    const wishlistContainer = document.querySelector("#dashboard-wishlist");
    if (!wishlistContainer) return;

    const session = requireSession();
    if (!session) return;

    document.querySelector("#dashboard-name").textContent = session.name.split(/\s+/)[0];
    document.querySelector("#member-since").textContent =
        new Date(session.createdAt).toLocaleDateString();

    document.querySelector("#logout-button")?.addEventListener("click", () => {
        localStorage.removeItem(STORAGE_KEYS.session);
        window.location.replace("index.html");
    });

    createGameModal();
    wishlistContainer.addEventListener("click", handleDashboardAction);
    loadDashboardGames();
}

async function loadDashboardGames() {
    try {
        const apiGames = await fetchGames();
        gameStore.games = [...fallbackGames, ...apiGames];
    } catch (error) {
        console.warn("The dashboard is using the local game catalogue.", error);
    }

    const container = document.querySelector("#dashboard-wishlist");
    renderWishlist(container, gameStore.games, gameStore.wishlist);

    document.querySelector("#dashboard-count").textContent = gameStore.wishlist.length;
    document.querySelector("#dashboard-empty").hidden = gameStore.wishlist.length > 0;

}

function handleDashboardAction(event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const game = gameStore.games.find((item) => item.id === button.dataset.id);
    if (!game) return;

    if (button.dataset.action === "wishlist") {
        gameStore.removeFromWishlist(game.id);
        loadDashboardGames();
    }

    if (button.dataset.action === "details") {
        openGameModal(game);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    updateHeader();
    initCatalog();
    initAuth();
    initDashboard();
    initModalKeys();
});
