// Proof-of-Concept Demo: Monster Memory & Playstyle Profile Systems
// This demonstrates how the systems work together

import {
  createInitialMonsterMemory,
  recordEncounter,
  recordDefeat,
  checkAdaptation,
  applyAdaptation,
  generateMonsterDialog,
  generateAdaptationNotification,
  setAsNemesis,
  getMonsterDisplayName,
  calculateAdaptationModifier,
} from "./monsterMemory";

import {
  createInitialPlaystyleProfile,
  recordKill,
  recordChestOpen,
  recordSkillUsage,
  recordPlayTime,
  recordOfflineTime,
  updatePlaystyleClassification,
  generatePlaystyleAnnouncement,
  applyAdjustment,
  updateSpeciesAffinity,
  getAffinityDescription,
} from "./playstyleProfile";

/**
 * Demo: Monster Memory System
 */
export function demoMonsterMemory() {
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("MONSTER MEMORY SYSTEM DEMO");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  // Create initial monster memory
  let slimeMemory = createInitialMonsterMemory("slime");
  console.log(`🐌 New monster spawned: ${slimeMemory.identity.id}`);
  console.log(`Dialog: "${generateMonsterDialog(slimeMemory, "Hero")}"\n`);

  // First encounter
  slimeMemory = recordEncounter(slimeMemory, 50);
  console.log(`⚔️ First encounter recorded. Total encounters: ${slimeMemory.history.encounters}`);

  // Kill with fire damage
  slimeMemory = recordDefeat(slimeMemory, "fire", 5, false);
  console.log(`🔥 Slime defeated by fire damage! Total defeats: ${slimeMemory.history.defeats}`);

  // Simulate many fire kills to trigger adaptation
  for (let i = 0; i < 55; i++) {
    slimeMemory = recordDefeat(slimeMemory, "fire", 4 + Math.random() * 2, false);
  }
  console.log(`🔥 After 56 fire kills, checking for adaptation...`);

  // Check for adaptation
  const adaptation = checkAdaptation(slimeMemory);
  if (adaptation) {
    console.log(`⚠️ ${generateAdaptationNotification(slimeMemory, adaptation)}`);
    slimeMemory = applyAdaptation(slimeMemory, adaptation);
    console.log(`📛 New display name: ${getMonsterDisplayName(slimeMemory)}`);
  }

  // Generate dialog for adapted monster
  console.log(`Dialog: "${generateMonsterDialog(slimeMemory, "Hero")}"\n`);

  // Calculate damage modifier
  const fireDamage = 100;
  const modifiedDamage = fireDamage * calculateAdaptationModifier(slimeMemory, "fire", false);
  console.log(`💥 Fire damage: ${fireDamage} → ${modifiedDamage} (50% reduction due to fire resistance)\n`);

  // Nemesis scenario
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("NEMESIS SCENARIO");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  let goblinMemory = createInitialMonsterMemory("goblin");
  goblinMemory = recordEncounter(goblinMemory, 30);
  goblinMemory = recordDefeat(goblinMemory, "crit", 3, false);
  
  console.log(`👺 Soul capture offered for ${goblinMemory.identity.id}`);
  console.log(`Player declines soul capture...`);
  goblinMemory = setAsNemesis(goblinMemory);
  console.log(`💀 ${goblinMemory.identity.id} becomes NEMESIS!`);
  console.log(`📛 New display name: ${getMonsterDisplayName(goblinMemory)}`);
  console.log(`Dialog: "${generateMonsterDialog(goblinMemory, "Hero")}"\n`);

  // Nemesis encounter
  const nemesisDamage = 100;
  const nemesisModifiedDamage = nemesisDamage * calculateAdaptationModifier(goblinMemory, "tap", false);
  console.log(`⚔️ Nemesis damage: ${nemesisDamage} → ${nemesisModifiedDamage} (50% increase due to nemesis status)\n`);
}

/**
 * Demo: Playstyle Profile System
 */
export function demoPlaystyleProfile() {
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("PLAYSTYLE PROFILE SYSTEM DEMO");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  let profile = createInitialPlaystyleProfile();
  console.log("🎮 Initial playstyle profile created");

  // Simulate aggressive playstyle
  console.log("\n📊 Simulating aggressive playstyle...");
  
  for (let i = 0; i < 100; i++) {
    profile = recordKill(profile, false, 2 + Math.random(), "tap");
    if (i % 10 === 0) {
      profile = recordPlayTime(profile, 60); // 1 minute per 10 kills
    }
  }

  profile = updatePlaystyleClassification(profile);
  console.log(`🎯 Detected playstyle: ${profile.primaryType.toUpperCase()}`);
  console.log(`\n${generatePlaystyleAnnouncement(profile, "Hero")}\n`);

  // Apply adjustment
  const baseReward = 100;
  const adjustedReward = applyAdjustment(profile, "combat_reward_multiplier", baseReward);
  console.log(`💰 Combat reward: ${baseReward} → ${adjustedReward} (30% bonus for aggressive playstyle)\n`);

  // Simulate collector playstyle
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("Simulating collector playstyle...");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  profile = createInitialPlaystyleProfile();
  
  for (let i = 0; i < 50; i++) {
    profile = recordKill(profile, false, 5 + Math.random() * 3, "tap");
    profile = recordChestOpen(profile);
  }

  profile = updatePlaystyleClassification(profile);
  console.log(`🎯 Detected playstyle: ${profile.primaryType.toUpperCase()}`);
  console.log(`\n${generatePlaystyleAnnouncement(profile, "Hero")}\n`);

  // Species affinity
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("SPECIES AFFINITY SYSTEM");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  profile = updateSpeciesAffinity(profile, "slime", 85);
  console.log(`🐌 Slime affinity: ${profile.affinities.slime}`);
  console.log(`🏷️ Affinity title: ${getAffinityDescription(profile, "slime")}`);

  profile = updateSpeciesAffinity(profile, "dragon", -60);
  console.log(`🐉 Dragon affinity: ${profile.affinities.dragon}`);
  console.log(`🏷️ Affinity title: ${getAffinityDescription(profile, "dragon")}\n`);
}

/**
 * Demo: Combined Systems
 */
export function demoCombinedSystems() {
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("COMBINED SYSTEMS DEMO");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  let profile = createInitialPlaystyleProfile();
  let slimeMemory = createInitialMonsterMemory("slime");

  console.log("🎮 Player starts hunting slimes...\n");

  // Player kills 30 slimes with pet
  for (let i = 0; i < 30; i++) {
    profile = recordKill(profile, false, 3 + Math.random(), "pet");
    slimeMemory = recordDefeat(slimeMemory, "pet", 3 + Math.random(), false);
    profile = updateSpeciesAffinity(profile, "slime", 3);
  }

  profile = recordPlayTime(profile, 180); // 3 minutes
  profile = updatePlaystyleClassification(profile);

  console.log(`🎯 Player playstyle: ${profile.primaryType.toUpperCase()}`);
  console.log(`🐌 Slime affinity: ${profile.affinities.slime} (${getAffinityDescription(profile, "slime")})`);
  console.log(`🐌 Slime kills by pet: ${slimeMemory.killPattern.byPet}`);

  // Check if slime adapts
  const adaptation = checkAdaptation(slimeMemory);
  if (adaptation) {
    console.log(`\n⚠️ ${generateAdaptationNotification(slimeMemory, adaptation)}`);
    slimeMemory = applyAdaptation(slimeMemory, adaptation);
    console.log(`📛 Slime evolved: ${getMonsterDisplayName(slimeMemory)}`);
  }

  console.log(`\n💬 Slime dialog: "${generateMonsterDialog(slimeMemory, "Hero")}"\n`);
}

// Run demos
export function runAllDemos() {
  demoMonsterMemory();
  console.log("\n\n");
  demoPlaystyleProfile();
  console.log("\n\n");
  demoCombinedSystems();
}

// Uncomment to run demos in development
// runAllDemos();
