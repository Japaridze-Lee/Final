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
    { id: "local-yotei", title: "Ghost of Yotei", image: "images/Yotei.jfif", genre: "action", platform: "PlayStation", rating: 4.8, description: "Step into the role of Atsu in a story of revenge set in the landscapes of northern Japan. Explore open fields, forests and mountain paths, improve your combat skills, and face the powerful group known as the Yōtei Six. Ghost of Yōtei blends cinematic samurai action with exploration and a personal journey.", source: "local" },
    { id: "local-horizon", title: "Horizon Forbidden West", image: "images/Horizon.jfif", genre: "adventure", platform: "PlayStation", rating: 4.7, description: "Join Aloy on a journey through a beautiful but dangerous post-apocalyptic world. Travel across varied environments, discover new communities, uncover the mystery behind a spreading blight, and fight powerful machines using weapons, traps and tactical combat. Exploration, story missions and machine encounters shape this action RPG adventure.", source: "local" },
    { id: "local-ghost", title: "Ghost of Tsushima", image: "images/ghost.jfif", genre: "action", platform: "PlayStation", rating: 4.9, description: "Become Jin Sakai and defend Tsushima during the Mongol invasion. Explore a richly detailed open world, master katana combat, use stealth when needed, and meet people whose stories reveal the cost of war. Your journey challenges the traditional samurai code as you choose how to protect your home.", source: "local" },
    { id: "local-sm", title: "Spider-Man: Miles Morales", image: "images/SM.jfif", genre: "action", platform: "PlayStation", rating: 4.6, description: "Experience New York through the eyes of Miles Morales as he learns what it means to become his own Spider-Man. Swing through the city, use bio-electric Venom powers and camouflage, and protect his Harlem community from a conflict that threatens his home. The adventure combines fast superhero combat with a personal coming-of-age story.", source: "local" },
    { id: "local-spider", title: "Marvel's Spider-Man", image: "images/SPM.jfif", genre: "adventure", platform: "PlayStation", rating: 4.6, description: "Play as Peter Parker in an original superhero adventure across New York City. Balance everyday responsibilities with protecting the city, move freely between its neighbourhoods, and combine acrobatic web-slinging with dynamic combat. The story brings Peter face to face with familiar allies and dangerous enemies.", source: "local" },
    { id: "local-gta", title: "Grand Theft Auto V", image: "images/GTA5.jfif", genre: "action", platform: "PlayStation", rating: 4.5, description: "Explore the sprawling world of Los Santos through the connected stories of Michael, Franklin and Trevor. Switch between three protagonists, take on missions and heists, and discover a city filled with activities, vehicles and unexpected encounters. The open-world design lets you move between story missions and free exploration.", source: "local" },
    { id: "local-gta6", title: "Grand Theft Auto VI", image: "images/GTA6.jfif", genre: "action", platform: "PlayStation", rating: 4.9, description: "Return to the Grand Theft Auto universe in a crime adventure set in the state of Leonida and the neon-lit streets of Vice City. Follow a new criminal story, explore contrasting districts and landscapes, and experience the series' familiar mix of open-world exploration, missions and high-stakes action.", source: "local" },
    { id: "local-hogwarts", title: "Hogwarts Legacy", image: "images/Hogwarts.jfif", genre: "role-playing-games-rpg", platform: "PlayStation", rating: 4.5, description: "Experience life as a student at Hogwarts in the 1800s, long before the familiar Harry Potter story. Create your character, attend lessons, learn spells, brew potions and explore the castle and surrounding wizarding world. Your choices and discoveries lead into a mystery involving ancient magic.", source: "local" },
    { id: "local-uncharted", title: "Uncharted", image: "images/Uncharted.jfif", genre: "adventure", platform: "PlayStation", rating: 4.7, description: "Join treasure hunters on a cinematic adventure filled with ancient locations, puzzles, climbing and action. Explore spectacular environments, uncover clues to lost history, and follow a story shaped by friendship, danger and the search for legendary treasure.", source: "local" },
    { id: "local-witcher", title: "The Witcher 3", image: "images/Witcher.jfif", genre: "role-playing-games-rpg", platform: "PlayStation", rating: 4.9, description: "Follow Geralt of Rivia, a professional monster hunter searching for Ciri across a vast world shaped by war, political conflict and dangerous magic. Track contracts, investigate mysteries, make choices with lasting consequences, and prepare for battles against human and supernatural enemies.", source: "local" }
];
