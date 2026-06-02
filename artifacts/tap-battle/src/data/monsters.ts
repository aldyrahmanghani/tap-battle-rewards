import type { Monster } from "../types";

export const MONSTERS: Monster[] = [
  // WORLD 1 - GRASSLAND
  { id: "w1_slime", name: "Green Slime", world: 1, worldName: "Grassland", tier: "normal", emoji: "🟢", baseHp: 50, baseRewardScore: 10, baseRewardCoins: 0, chestDropChance: 0.05, description: "A harmless gelatinous blob." },
  { id: "w1_beetle", name: "Dung Beetle", world: 1, worldName: "Grassland", tier: "normal", emoji: "🪲", baseHp: 65, baseRewardScore: 12, baseRewardCoins: 0, chestDropChance: 0.05 },
  { id: "w1_rabbit", name: "Mad Rabbit", world: 1, worldName: "Grassland", tier: "normal", emoji: "🐇", baseHp: 80, baseRewardScore: 15, baseRewardCoins: 0, chestDropChance: 0.06 },
  { id: "w1_mushroom", name: "Poison Shroom", world: 1, worldName: "Grassland", tier: "normal", emoji: "🍄", baseHp: 90, baseRewardScore: 18, baseRewardCoins: 0, chestDropChance: 0.06 },
  { id: "w1_wasp", name: "Giant Wasp", world: 1, worldName: "Grassland", tier: "normal", emoji: "🐝", baseHp: 100, baseRewardScore: 20, baseRewardCoins: 0, chestDropChance: 0.07 },
  { id: "w1_snake", name: "Grass Snake", world: 1, worldName: "Grassland", tier: "normal", emoji: "🐍", baseHp: 120, baseRewardScore: 24, baseRewardCoins: 0, chestDropChance: 0.07 },
  { id: "w1_wolf", name: "Wild Wolf", world: 1, worldName: "Grassland", tier: "elite", emoji: "🐺", baseHp: 200, baseRewardScore: 40, baseRewardCoins: 1, chestDropChance: 0.12 },
  { id: "w1_bear", name: "Brown Bear", world: 1, worldName: "Grassland", tier: "elite", emoji: "🐻", baseHp: 250, baseRewardScore: 50, baseRewardCoins: 1, chestDropChance: 0.12 },
  { id: "w1_golem", name: "Mud Golem", world: 1, worldName: "Grassland", tier: "miniboss", emoji: "🗿", baseHp: 500, baseRewardScore: 100, baseRewardCoins: 2, chestDropChance: 0.20 },
  { id: "w1_boss", name: "King Boar", world: 1, worldName: "Grassland", tier: "boss", emoji: "🐗", baseHp: 2000, baseRewardScore: 500, baseRewardCoins: 10, chestDropChance: 1.0, isBoss: true },

  // WORLD 2 - FOREST
  { id: "w2_sprite", name: "Forest Sprite", world: 2, worldName: "Forest", tier: "normal", emoji: "🧚", baseHp: 150, baseRewardScore: 30, baseRewardCoins: 0, chestDropChance: 0.06 },
  { id: "w2_mushroom", name: "Elder Shroom", world: 2, worldName: "Forest", tier: "normal", emoji: "🍄", baseHp: 170, baseRewardScore: 34, baseRewardCoins: 0, chestDropChance: 0.06 },
  { id: "w2_fox", name: "Cunning Fox", world: 2, worldName: "Forest", tier: "normal", emoji: "🦊", baseHp: 190, baseRewardScore: 38, baseRewardCoins: 0, chestDropChance: 0.07 },
  { id: "w2_spider", name: "Web Spinner", world: 2, worldName: "Forest", tier: "normal", emoji: "🕷️", baseHp: 210, baseRewardScore: 42, baseRewardCoins: 0, chestDropChance: 0.07 },
  { id: "w2_owl", name: "Shadow Owl", world: 2, worldName: "Forest", tier: "normal", emoji: "🦉", baseHp: 230, baseRewardScore: 46, baseRewardCoins: 0, chestDropChance: 0.07 },
  { id: "w2_deer", name: "Cursed Deer", world: 2, worldName: "Forest", tier: "normal", emoji: "🦌", baseHp: 260, baseRewardScore: 52, baseRewardCoins: 0, chestDropChance: 0.08 },
  { id: "w2_treant", name: "Ancient Treant", world: 2, worldName: "Forest", tier: "elite", emoji: "🌳", baseHp: 450, baseRewardScore: 90, baseRewardCoins: 2, chestDropChance: 0.15 },
  { id: "w2_witch", name: "Forest Witch", world: 2, worldName: "Forest", tier: "elite", emoji: "🧙", baseHp: 500, baseRewardScore: 100, baseRewardCoins: 2, chestDropChance: 0.15 },
  { id: "w2_mini", name: "Werewolf", world: 2, worldName: "Forest", tier: "miniboss", emoji: "🐺", baseHp: 1200, baseRewardScore: 240, baseRewardCoins: 5, chestDropChance: 0.25 },
  { id: "w2_boss", name: "Forest Dragon", world: 2, worldName: "Forest", tier: "boss", emoji: "🐉", baseHp: 5000, baseRewardScore: 1200, baseRewardCoins: 25, chestDropChance: 1.0, isBoss: true },

  // WORLD 3 - CAVE
  { id: "w3_bat", name: "Cave Bat", world: 3, worldName: "Cave", tier: "normal", emoji: "🦇", baseHp: 350, baseRewardScore: 70, baseRewardCoins: 1, chestDropChance: 0.07 },
  { id: "w3_rat", name: "Giant Rat", world: 3, worldName: "Cave", tier: "normal", emoji: "🐀", baseHp: 380, baseRewardScore: 76, baseRewardCoins: 1, chestDropChance: 0.07 },
  { id: "w3_crab", name: "Rock Crab", world: 3, worldName: "Cave", tier: "normal", emoji: "🦀", baseHp: 420, baseRewardScore: 84, baseRewardCoins: 1, chestDropChance: 0.07 },
  { id: "w3_troll", name: "Cave Troll", world: 3, worldName: "Cave", tier: "normal", emoji: "👹", baseHp: 460, baseRewardScore: 92, baseRewardCoins: 1, chestDropChance: 0.08 },
  { id: "w3_worm", name: "Blind Worm", world: 3, worldName: "Cave", tier: "normal", emoji: "🪱", baseHp: 500, baseRewardScore: 100, baseRewardCoins: 1, chestDropChance: 0.08 },
  { id: "w3_gem", name: "Gem Lurker", world: 3, worldName: "Cave", tier: "normal", emoji: "💎", baseHp: 540, baseRewardScore: 108, baseRewardCoins: 1, chestDropChance: 0.09 },
  { id: "w3_gargoyle", name: "Stone Gargoyle", world: 3, worldName: "Cave", tier: "elite", emoji: "🗿", baseHp: 900, baseRewardScore: 180, baseRewardCoins: 3, chestDropChance: 0.18 },
  { id: "w3_ghost", name: "Cave Ghost", world: 3, worldName: "Cave", tier: "elite", emoji: "👻", baseHp: 1000, baseRewardScore: 200, baseRewardCoins: 3, chestDropChance: 0.18 },
  { id: "w3_mini", name: "Minotaur", world: 3, worldName: "Cave", tier: "miniboss", emoji: "🐂", baseHp: 2500, baseRewardScore: 500, baseRewardCoins: 10, chestDropChance: 0.30 },
  { id: "w3_boss", name: "Cavern Hydra", world: 3, worldName: "Cave", tier: "boss", emoji: "🐲", baseHp: 10000, baseRewardScore: 2500, baseRewardCoins: 50, chestDropChance: 1.0, isBoss: true },

  // WORLD 4 - DESERT
  { id: "w4_scorpion", name: "Desert Scorpion", world: 4, worldName: "Desert", tier: "normal", emoji: "🦂", baseHp: 700, baseRewardScore: 140, baseRewardCoins: 1, chestDropChance: 0.08 },
  { id: "w4_snake", name: "Sand Viper", world: 4, worldName: "Desert", tier: "normal", emoji: "🐍", baseHp: 750, baseRewardScore: 150, baseRewardCoins: 1, chestDropChance: 0.08 },
  { id: "w4_camel", name: "Undead Camel", world: 4, worldName: "Desert", tier: "normal", emoji: "🐪", baseHp: 820, baseRewardScore: 164, baseRewardCoins: 2, chestDropChance: 0.08 },
  { id: "w4_vulture", name: "Bone Vulture", world: 4, worldName: "Desert", tier: "normal", emoji: "🦅", baseHp: 880, baseRewardScore: 176, baseRewardCoins: 2, chestDropChance: 0.09 },
  { id: "w4_mummy", name: "Sand Mummy", world: 4, worldName: "Desert", tier: "normal", emoji: "🧟", baseHp: 950, baseRewardScore: 190, baseRewardCoins: 2, chestDropChance: 0.09 },
  { id: "w4_sphinx", name: "Baby Sphinx", world: 4, worldName: "Desert", tier: "normal", emoji: "🦁", baseHp: 1000, baseRewardScore: 200, baseRewardCoins: 2, chestDropChance: 0.09 },
  { id: "w4_giant", name: "Sand Giant", world: 4, worldName: "Desert", tier: "elite", emoji: "👾", baseHp: 1800, baseRewardScore: 360, baseRewardCoins: 5, chestDropChance: 0.20 },
  { id: "w4_djinn", name: "Dark Djinn", world: 4, worldName: "Desert", tier: "elite", emoji: "🧞", baseHp: 2000, baseRewardScore: 400, baseRewardCoins: 6, chestDropChance: 0.20 },
  { id: "w4_mini", name: "Pyramid Lord", world: 4, worldName: "Desert", tier: "miniboss", emoji: "⚱️", baseHp: 5000, baseRewardScore: 1000, baseRewardCoins: 20, chestDropChance: 0.35 },
  { id: "w4_boss", name: "Pharaoh Eternal", world: 4, worldName: "Desert", tier: "boss", emoji: "👑", baseHp: 20000, baseRewardScore: 5000, baseRewardCoins: 100, chestDropChance: 1.0, isBoss: true },

  // WORLD 5 - ICE KINGDOM
  { id: "w5_snowman", name: "Ice Golem", world: 5, worldName: "Ice Kingdom", tier: "normal", emoji: "⛄", baseHp: 1200, baseRewardScore: 240, baseRewardCoins: 2, chestDropChance: 0.09 },
  { id: "w5_penguin", name: "Frost Penguin", world: 5, worldName: "Ice Kingdom", tier: "normal", emoji: "🐧", baseHp: 1300, baseRewardScore: 260, baseRewardCoins: 2, chestDropChance: 0.09 },
  { id: "w5_wolf", name: "Arctic Wolf", world: 5, worldName: "Ice Kingdom", tier: "normal", emoji: "🐺", baseHp: 1400, baseRewardScore: 280, baseRewardCoins: 2, chestDropChance: 0.09 },
  { id: "w5_bear", name: "Polar Beast", world: 5, worldName: "Ice Kingdom", tier: "normal", emoji: "🐻‍❄️", baseHp: 1500, baseRewardScore: 300, baseRewardCoins: 3, chestDropChance: 0.10 },
  { id: "w5_yeti", name: "Frost Yeti", world: 5, worldName: "Ice Kingdom", tier: "normal", emoji: "🦣", baseHp: 1650, baseRewardScore: 330, baseRewardCoins: 3, chestDropChance: 0.10 },
  { id: "w5_banshee", name: "Ice Banshee", world: 5, worldName: "Ice Kingdom", tier: "normal", emoji: "👻", baseHp: 1800, baseRewardScore: 360, baseRewardCoins: 3, chestDropChance: 0.10 },
  { id: "w5_knight", name: "Frozen Knight", world: 5, worldName: "Ice Kingdom", tier: "elite", emoji: "⚔️", baseHp: 3200, baseRewardScore: 640, baseRewardCoins: 8, chestDropChance: 0.22 },
  { id: "w5_witch", name: "Winter Witch", world: 5, worldName: "Ice Kingdom", tier: "elite", emoji: "🧙‍♀️", baseHp: 3600, baseRewardScore: 720, baseRewardCoins: 9, chestDropChance: 0.22 },
  { id: "w5_mini", name: "Blizzard Titan", world: 5, worldName: "Ice Kingdom", tier: "miniboss", emoji: "🌨️", baseHp: 9000, baseRewardScore: 1800, baseRewardCoins: 36, chestDropChance: 0.40 },
  { id: "w5_boss", name: "Ice Queen", world: 5, worldName: "Ice Kingdom", tier: "boss", emoji: "👸", baseHp: 40000, baseRewardScore: 10000, baseRewardCoins: 200, chestDropChance: 1.0, isBoss: true },

  // WORLD 6 - VOLCANO
  { id: "w6_salamander", name: "Lava Salamander", world: 6, worldName: "Volcano", tier: "normal", emoji: "🦎", baseHp: 2200, baseRewardScore: 440, baseRewardCoins: 3, chestDropChance: 0.10 },
  { id: "w6_imp", name: "Fire Imp", world: 6, worldName: "Volcano", tier: "normal", emoji: "😈", baseHp: 2400, baseRewardScore: 480, baseRewardCoins: 3, chestDropChance: 0.10 },
  { id: "w6_phoenix", name: "Ember Phoenix", world: 6, worldName: "Volcano", tier: "normal", emoji: "🐦‍🔥", baseHp: 2600, baseRewardScore: 520, baseRewardCoins: 4, chestDropChance: 0.10 },
  { id: "w6_demon", name: "Lesser Demon", world: 6, worldName: "Volcano", tier: "normal", emoji: "👿", baseHp: 2800, baseRewardScore: 560, baseRewardCoins: 4, chestDropChance: 0.11 },
  { id: "w6_magma", name: "Magma Crawler", world: 6, worldName: "Volcano", tier: "normal", emoji: "🌋", baseHp: 3000, baseRewardScore: 600, baseRewardCoins: 4, chestDropChance: 0.11 },
  { id: "w6_ifrit", name: "Ifrit Warrior", world: 6, worldName: "Volcano", tier: "normal", emoji: "🔥", baseHp: 3200, baseRewardScore: 640, baseRewardCoins: 5, chestDropChance: 0.11 },
  { id: "w6_fire_giant", name: "Fire Giant", world: 6, worldName: "Volcano", tier: "elite", emoji: "👹", baseHp: 5500, baseRewardScore: 1100, baseRewardCoins: 12, chestDropChance: 0.25 },
  { id: "w6_elder_demon", name: "Elder Demon", world: 6, worldName: "Volcano", tier: "elite", emoji: "😤", baseHp: 6000, baseRewardScore: 1200, baseRewardCoins: 14, chestDropChance: 0.25 },
  { id: "w6_mini", name: "Volcano Colossus", world: 6, worldName: "Volcano", tier: "miniboss", emoji: "🗻", baseHp: 15000, baseRewardScore: 3000, baseRewardCoins: 60, chestDropChance: 0.45 },
  { id: "w6_boss", name: "Infernal Lord", world: 6, worldName: "Volcano", tier: "boss", emoji: "🔱", baseHp: 70000, baseRewardScore: 18000, baseRewardCoins: 350, chestDropChance: 1.0, isBoss: true },

  // WORLD 7 - OCEAN
  { id: "w7_crab", name: "Sea Crab", world: 7, worldName: "Ocean", tier: "normal", emoji: "🦀", baseHp: 4000, baseRewardScore: 800, baseRewardCoins: 5, chestDropChance: 0.11 },
  { id: "w7_shark", name: "Void Shark", world: 7, worldName: "Ocean", tier: "normal", emoji: "🦈", baseHp: 4400, baseRewardScore: 880, baseRewardCoins: 5, chestDropChance: 0.11 },
  { id: "w7_jellyfish", name: "Storm Jelly", world: 7, worldName: "Ocean", tier: "normal", emoji: "🪼", baseHp: 4800, baseRewardScore: 960, baseRewardCoins: 6, chestDropChance: 0.12 },
  { id: "w7_octopus", name: "Dark Octopus", world: 7, worldName: "Ocean", tier: "normal", emoji: "🐙", baseHp: 5200, baseRewardScore: 1040, baseRewardCoins: 6, chestDropChance: 0.12 },
  { id: "w7_whale", name: "Cursed Whale", world: 7, worldName: "Ocean", tier: "normal", emoji: "🐋", baseHp: 5600, baseRewardScore: 1120, baseRewardCoins: 7, chestDropChance: 0.12 },
  { id: "w7_siren", name: "Deep Siren", world: 7, worldName: "Ocean", tier: "normal", emoji: "🧜", baseHp: 6000, baseRewardScore: 1200, baseRewardCoins: 7, chestDropChance: 0.12 },
  { id: "w7_sea_serpent", name: "Sea Serpent", world: 7, worldName: "Ocean", tier: "elite", emoji: "🐉", baseHp: 10000, baseRewardScore: 2000, baseRewardCoins: 18, chestDropChance: 0.27 },
  { id: "w7_kraken_jr", name: "Young Kraken", world: 7, worldName: "Ocean", tier: "elite", emoji: "🦑", baseHp: 11000, baseRewardScore: 2200, baseRewardCoins: 20, chestDropChance: 0.27 },
  { id: "w7_mini", name: "Abyssal Horror", world: 7, worldName: "Ocean", tier: "miniboss", emoji: "🌊", baseHp: 25000, baseRewardScore: 5000, baseRewardCoins: 100, chestDropChance: 0.50 },
  { id: "w7_boss", name: "Ancient Kraken", world: 7, worldName: "Ocean", tier: "boss", emoji: "🦑", baseHp: 120000, baseRewardScore: 30000, baseRewardCoins: 600, chestDropChance: 1.0, isBoss: true },

  // WORLD 8 - SKY
  { id: "w8_hawk", name: "Storm Hawk", world: 8, worldName: "Sky", tier: "normal", emoji: "🦅", baseHp: 7000, baseRewardScore: 1400, baseRewardCoins: 8, chestDropChance: 0.12 },
  { id: "w8_griffin", name: "Young Griffin", world: 8, worldName: "Sky", tier: "normal", emoji: "🦁", baseHp: 7500, baseRewardScore: 1500, baseRewardCoins: 8, chestDropChance: 0.12 },
  { id: "w8_pegasus", name: "Dark Pegasus", world: 8, worldName: "Sky", tier: "normal", emoji: "🐴", baseHp: 8000, baseRewardScore: 1600, baseRewardCoins: 9, chestDropChance: 0.12 },
  { id: "w8_thunder", name: "Thunder Bird", world: 8, worldName: "Sky", tier: "normal", emoji: "⚡", baseHp: 8500, baseRewardScore: 1700, baseRewardCoins: 9, chestDropChance: 0.13 },
  { id: "w8_angel_fallen", name: "Fallen Angel", world: 8, worldName: "Sky", tier: "normal", emoji: "😇", baseHp: 9000, baseRewardScore: 1800, baseRewardCoins: 10, chestDropChance: 0.13 },
  { id: "w8_cloudwyrm", name: "Cloud Wyrm", world: 8, worldName: "Sky", tier: "normal", emoji: "☁️", baseHp: 9500, baseRewardScore: 1900, baseRewardCoins: 10, chestDropChance: 0.13 },
  { id: "w8_seraph", name: "War Seraph", world: 8, worldName: "Sky", tier: "elite", emoji: "🌟", baseHp: 17000, baseRewardScore: 3400, baseRewardCoins: 28, chestDropChance: 0.30 },
  { id: "w8_wyvern", name: "Sky Wyvern", world: 8, worldName: "Sky", tier: "elite", emoji: "🐲", baseHp: 19000, baseRewardScore: 3800, baseRewardCoins: 32, chestDropChance: 0.30 },
  { id: "w8_mini", name: "Celestial Titan", world: 8, worldName: "Sky", tier: "miniboss", emoji: "🌤️", baseHp: 45000, baseRewardScore: 9000, baseRewardCoins: 180, chestDropChance: 0.55 },
  { id: "w8_boss", name: "Sky God Garuda", world: 8, worldName: "Sky", tier: "boss", emoji: "🦚", baseHp: 200000, baseRewardScore: 50000, baseRewardCoins: 1000, chestDropChance: 1.0, isBoss: true },

  // WORLD 9 - SPACE
  { id: "w9_alien", name: "Space Alien", world: 9, worldName: "Space", tier: "normal", emoji: "👽", baseHp: 12000, baseRewardScore: 2400, baseRewardCoins: 12, chestDropChance: 0.13 },
  { id: "w9_robot", name: "Rogue Robot", world: 9, worldName: "Space", tier: "normal", emoji: "🤖", baseHp: 13000, baseRewardScore: 2600, baseRewardCoins: 13, chestDropChance: 0.13 },
  { id: "w9_meteor", name: "Meteor Golem", world: 9, worldName: "Space", tier: "normal", emoji: "☄️", baseHp: 14000, baseRewardScore: 2800, baseRewardCoins: 14, chestDropChance: 0.13 },
  { id: "w9_satellite", name: "Killer Drone", world: 9, worldName: "Space", tier: "normal", emoji: "🛰️", baseHp: 15000, baseRewardScore: 3000, baseRewardCoins: 15, chestDropChance: 0.14 },
  { id: "w9_nebula", name: "Nebula Beast", world: 9, worldName: "Space", tier: "normal", emoji: "🌌", baseHp: 16000, baseRewardScore: 3200, baseRewardCoins: 16, chestDropChance: 0.14 },
  { id: "w9_supernova", name: "Supernova Wraith", world: 9, worldName: "Space", tier: "normal", emoji: "💫", baseHp: 17000, baseRewardScore: 3400, baseRewardCoins: 17, chestDropChance: 0.14 },
  { id: "w9_overlord", name: "Galactic Overlord", world: 9, worldName: "Space", tier: "elite", emoji: "🌠", baseHp: 30000, baseRewardScore: 6000, baseRewardCoins: 50, chestDropChance: 0.33 },
  { id: "w9_blackhole", name: "Black Hole Spawn", world: 9, worldName: "Space", tier: "elite", emoji: "⚫", baseHp: 35000, baseRewardScore: 7000, baseRewardCoins: 58, chestDropChance: 0.33 },
  { id: "w9_mini", name: "Void Leviathan", world: 9, worldName: "Space", tier: "miniboss", emoji: "🌑", baseHp: 80000, baseRewardScore: 16000, baseRewardCoins: 320, chestDropChance: 0.60 },
  { id: "w9_boss", name: "Galactic Emperor", world: 9, worldName: "Space", tier: "boss", emoji: "🪐", baseHp: 350000, baseRewardScore: 90000, baseRewardCoins: 1800, chestDropChance: 1.0, isBoss: true },

  // WORLD 10 - COSMIC
  { id: "w10_phantom", name: "Cosmic Phantom", world: 10, worldName: "Cosmic", tier: "normal", emoji: "🌀", baseHp: 22000, baseRewardScore: 4400, baseRewardCoins: 22, chestDropChance: 0.14 },
  { id: "w10_titan", name: "Astral Titan", world: 10, worldName: "Cosmic", tier: "normal", emoji: "✨", baseHp: 24000, baseRewardScore: 4800, baseRewardCoins: 24, chestDropChance: 0.14 },
  { id: "w10_rift", name: "Rift Stalker", world: 10, worldName: "Cosmic", tier: "normal", emoji: "🌀", baseHp: 26000, baseRewardScore: 5200, baseRewardCoins: 26, chestDropChance: 0.14 },
  { id: "w10_void", name: "Void Hunter", world: 10, worldName: "Cosmic", tier: "normal", emoji: "🕳️", baseHp: 28000, baseRewardScore: 5600, baseRewardCoins: 28, chestDropChance: 0.15 },
  { id: "w10_shadow", name: "Shadow Devourer", world: 10, worldName: "Cosmic", tier: "normal", emoji: "🌚", baseHp: 30000, baseRewardScore: 6000, baseRewardCoins: 30, chestDropChance: 0.15 },
  { id: "w10_nebula", name: "Nebula Wraith", world: 10, worldName: "Cosmic", tier: "normal", emoji: "🌌", baseHp: 32000, baseRewardScore: 6400, baseRewardCoins: 32, chestDropChance: 0.15 },
  { id: "w10_eternal", name: "Eternal Watcher", world: 10, worldName: "Cosmic", tier: "elite", emoji: "👁️", baseHp: 55000, baseRewardScore: 11000, baseRewardCoins: 90, chestDropChance: 0.36 },
  { id: "w10_celestial", name: "Celestial God", world: 10, worldName: "Cosmic", tier: "elite", emoji: "☀️", baseHp: 65000, baseRewardScore: 13000, baseRewardCoins: 108, chestDropChance: 0.36 },
  { id: "w10_mini", name: "Primordial Serpent", world: 10, worldName: "Cosmic", tier: "miniboss", emoji: "🐍", baseHp: 150000, baseRewardScore: 30000, baseRewardCoins: 600, chestDropChance: 0.65 },
  { id: "w10_boss", name: "Cosmos Destroyer", world: 10, worldName: "Cosmic", tier: "boss", emoji: "💥", baseHp: 700000, baseRewardScore: 175000, baseRewardCoins: 3500, chestDropChance: 1.0, isBoss: true },
];

export const WORLDS = [
  { id: 1, name: "Grassland", emoji: "🌿", unlockLevel: 1 },
  { id: 2, name: "Forest", emoji: "🌲", unlockLevel: 10 },
  { id: 3, name: "Cave", emoji: "🕳️", unlockLevel: 20 },
  { id: 4, name: "Desert", emoji: "🏜️", unlockLevel: 30 },
  { id: 5, name: "Ice Kingdom", emoji: "❄️", unlockLevel: 40 },
  { id: 6, name: "Volcano", emoji: "🌋", unlockLevel: 50 },
  { id: 7, name: "Ocean", emoji: "🌊", unlockLevel: 60 },
  { id: 8, name: "Sky", emoji: "☁️", unlockLevel: 70 },
  { id: 9, name: "Space", emoji: "🌌", unlockLevel: 80 },
  { id: 10, name: "Cosmic", emoji: "✨", unlockLevel: 90 },
];

export function getMonsterForLevel(level: number): Monster {
  const worldIndex = Math.floor((level - 1) / 10);
  const worldId = (worldIndex % 10) + 1;
  const positionInWorld = (level - 1) % 10;
  
  const worldMonsters = MONSTERS.filter((m) => m.world === worldId);
  if (worldMonsters.length === 0) return MONSTERS[0];
  
  const index = positionInWorld % worldMonsters.length;
  const isBossLevel = level % 10 === 0;
  
  if (isBossLevel) {
    const boss = worldMonsters.find((m) => m.isBoss);
    return boss ?? worldMonsters[worldMonsters.length - 1];
  }
  
  const nonBoss = worldMonsters.filter((m) => !m.isBoss);
  return nonBoss[index % nonBoss.length] ?? worldMonsters[0];
}
