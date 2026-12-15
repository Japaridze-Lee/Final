export function renderGames(container, games, wishlist = []) {
    if (!container) return;

    if (!games.length) {
        container.innerHTML = '<p class="empty-state">No games match your search.</p>';
        return;
    }

    container.innerHTML = games.map((game) => {
        const saved = wishlist.includes(game.id);
        const title = escapeHTML(game.title);

        return `
            <article class="game-card dynamic-game-card">
                <img src="${escapeAttribute(game.image)}" alt="${title}" loading="lazy">
                <div class="dynamic-game-info">
                    <h3>${title}</h3>
                    <p>${escapeHTML(game.platform || "PlayStation")} · ${escapeHTML(game.genre || "Game")}</p>
                    <span class="game-rating"><i class="fa-solid fa-star"></i> ${Number(game.rating || 0).toFixed(1)}</span>
                    <button class="wishlist-action ${saved ? "is-saved" : ""}" type="button"
                        data-action="wishlist" data-id="${escapeAttribute(game.id)}"
                        aria-pressed="${saved}">${saved ? "♥ Saved" : "♡ Add to Wishlist"}</button>
                    <button class="details-action" type="button" data-action="details"
                        data-id="${escapeAttribute(game.id)}">View details</button>
                </div>
            </article>
        `;
    }).join("");
}

export function renderWishlist(container, games, wishlist) {
    const savedGames = wishlist
        .map((id) => games.find((game) => game.id === id))
        .filter(Boolean);

    renderGames(container, savedGames, wishlist);
}

export function setStatus(element, message, state = "") {
    if (!element) return;
    element.textContent = message;
    element.dataset.state = state;
}

export function openGameModal(game) {
    const modal = document.querySelector("#game-modal");
    if (!modal || !game) return;

    modal.querySelector("[data-modal-title]").textContent = game.title;
    modal.querySelector("[data-modal-description]").textContent =
        game.description || "No additional description available.";
    modal.querySelector("[data-modal-image]").src = game.image;
    modal.querySelector("[data-modal-platform]").textContent =
        game.platform || "Platform information unavailable";

    modal.hidden = false;
    document.body.classList.add("modal-open");
}

export function closeGameModal() {
    const modal = document.querySelector("#game-modal");
    if (modal) modal.hidden = true;
    document.body.classList.remove("modal-open");
}

function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[character]));
}

function escapeAttribute(value = "") {
    return escapeHTML(value);
}
