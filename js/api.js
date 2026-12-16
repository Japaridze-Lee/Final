const API_URL = "https://www.freetogame.com/api/games";

export async function fetchGames() {
    const response = await fetch(API_URL);

    if (!response.ok) {
        throw new Error(`Game API request failed: ${response.status}`);
    }

    const games = await response.json();

    if (!Array.isArray(games)) {
        throw new Error("The game API returned an unexpected response.");
    }

    return games.slice(0, 30).map((game) => ({
        id: `api-${game.id}`,
        title: game.title,
        image: game.thumbnail,
        genre: (game.genre || "Other").toLowerCase().replaceAll(" ", "-"),
        platform: game.platform || "PC",
        rating: Number(game.rating) > 0 ? Number(game.rating) : null,
        description: game.short_description || "Discover this game.",
        source: "api"
    }));
}

export async function fetchGameDetails(gameId) {
    const response = await fetch(`https://www.freetogame.com/api/game?id=${encodeURIComponent(gameId)}`);
    if (!response.ok) {
        throw new Error(`Game details request failed: ${response.status}`);
    }
    return response.json();
}

export const fallbackGames = [
    { id: "local-yotei", title: "Ghost of Yotei", image: "images/Yotei.jfif", genre: "action", platform: "PlayStation", rating: 4.8, description: "An atmospheric action adventure.", source: "local" },
    { id: "local-horizon", title: "Horizon Forbidden West", image: "images/Horizon.jfif", genre: "adventure", platform: "PlayStation", rating: 4.7, description: "Explore a beautiful post-apocalyptic world.", source: "local" },
    { id: "local-ghost", title: "Ghost of Tsushima", image: "images/ghost.jfif", genre: "action", platform: "PlayStation", rating: 4.9, description: "Become the Ghost of Tsushima.", source: "local" },
    { id: "local-sm", title: "Spider-Man: Miles Morales", image: "images/SM.jfif", genre: "action", platform: "PlayStation", rating: 4.6, description: "Swing through a wintery New York.", source: "local" },
    { id: "local-spider", title: "Marvel's Spider-Man", image: "images/SPM.jfif", genre: "adventure", platform: "PlayStation", rating: 4.6, description: "Experience a superhero adventure.", source: "local" },
    { id: "local-gta", title: "Grand Theft Auto V", image: "images/GTA5.jfif", genre: "action", platform: "PlayStation", rating: 4.5, description: "Explore Los Santos.", source: "local" },
    { id: "local-gta6", title: "Grand Theft Auto VI", image: "images/GTA6.jfif", genre: "action", platform: "PlayStation", rating: 4.9, description: "The next chapter in the Grand Theft Auto series.", source: "local" },
    { id: "local-hogwarts", title: "Hogwarts Legacy", image: "images/Hogwarts.jfif", genre: "role-playing-games-rpg", platform: "PlayStation", rating: 4.5, description: "Discover the wizarding world.", source: "local" },
    { id: "local-uncharted", title: "Uncharted", image: "images/Uncharted.jfif", genre: "adventure", platform: "PlayStation", rating: 4.7, description: "A cinematic treasure-hunting adventure.", source: "local" },
    { id: "local-witcher", title: "The Witcher 3", image: "images/Witcher.jfif", genre: "role-playing-games-rpg", platform: "PlayStation", rating: 4.9, description: "A legendary open-world RPG.", source: "local" }
];
