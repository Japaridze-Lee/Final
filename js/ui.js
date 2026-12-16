export function renderGames(container, games, wishlist = [], userRatings = {}) {
    if (!container) return;

    if (!games.length) {
        container.innerHTML = '<p class="empty-state">No games match your search.</p>';
        return;
    }

    container.innerHTML = games.map((game) => {
        const saved = wishlist.includes(game.id);
        const userRating = userRatings[game.id];
        const suppliedRating = Number(game.rating) > 0 ? Number(game.rating) : null;
        const ratingMarkup = userRating
            ? `<span class="game-rating"><i class="fa-solid fa-star"></i> Your rating: ${userRating}/5</span>`
            : suppliedRating
                ? `<span class="game-rating"><i class="fa-solid fa-star"></i> Featured: ${suppliedRating.toFixed(1)}/5</span>`
                : '<span class="game-rating unrated"><i class="fa-regular fa-star"></i> Not rated yet</span>';
        const title = escapeHTML(game.title);
        const description = escapeHTML(game.description || "Description will be available soon.");

        return `
            <article class="game-card dynamic-game-card" data-id="${escapeAttribute(game.id)}" tabindex="0">
                <img src="${escapeAttribute(game.image)}" alt="${title}" loading="lazy">
                <div class="dynamic-game-info">
                    <h3>${title}</h3>
                    <p class="game-meta">${escapeHTML(game.platform || "PlayStation")} · ${escapeHTML(game.genre || "Game")}</p>
                    <p class="game-description">${description}</p>
                    ${ratingMarkup}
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

export function renderWishlist(container, games, wishlist, userRatings = {}) {
    const savedGames = wishlist
        .map((id) => games.find((game) => game.id === id))
        .filter(Boolean);

    renderGames(container, savedGames, wishlist, userRatings);
}

export function setStatus(element, message, state = "") {
    if (!element) return;
    element.textContent = message;
    element.dataset.state = state;
}

export function openGameModal(game, { isSaved = false, userRating = null } = {}) {
    const modal = document.querySelector("#game-modal");
    if (!modal || !game) return;

    modal.dataset.gameId = game.id;
    modal.querySelector("[data-modal-title]").textContent = game.title;
    modal.querySelector("[data-modal-description]").textContent =
        game.description || "No additional description available.";
    modal.querySelector("[data-modal-image]").src = game.image;
    modal.querySelector("[data-modal-image]").alt = game.title;
    modal.querySelector("[data-modal-platform]").textContent =
        game.platform || "Platform information unavailable";

    const wishlistButton = modal.querySelector("[data-modal-wishlist]");
    wishlistButton.dataset.id = game.id;
    updateModalWishlist(isSaved);
    updateModalRating(userRating);

    modal.querySelectorAll('[data-action="rate"]').forEach((button) => {
        button.dataset.id = game.id;
    });

    modal.hidden = false;
    document.body.classList.add("modal-open");
}

export function updateModalWishlist(isSaved) {
    const button = document.querySelector("[data-modal-wishlist]");
    if (!button) return;

    button.textContent = isSaved ? "♥ Saved to Wishlist" : "♡ Add to Wishlist";
    button.classList.toggle("is-saved", isSaved);
    button.setAttribute("aria-pressed", String(isSaved));
}

export function updateModalRating(rating) {
    const status = document.querySelector("[data-modal-rating]");
    if (status) {
        status.textContent = rating
            ? `Your rating: ${rating}/5 · Saved on this device`
            : "Not rated yet. Your rating is saved on this device.";
    }

    document.querySelectorAll(".rating-star").forEach((button) => {
        const selected = rating && Number(button.dataset.rating) <= Number(rating);
        button.classList.toggle("is-selected", Boolean(selected));
        button.setAttribute("aria-pressed", String(Boolean(selected)));
    });
}

export function closeGameModal() {
    const modal = document.querySelector("#game-modal");
    if (modal) {
        modal.hidden = true;
        delete modal.dataset.gameId;
    }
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
