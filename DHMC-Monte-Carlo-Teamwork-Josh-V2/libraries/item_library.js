/* * --- ITEM LIBRARY PARSED EFFECT REFERENCE ---
 * * This library uses a 'parsed_effect' object to define mechanical capabilities 
 * for weapons and armor. The engine reads these effects during hydration and combat.
 * * SCHEMA:
 * feature: {
 * name: "String",
 * description: "String",
 * parsed_effect: {
 * actions: [ { action_type: "TYPE", ...details } ]
 * }
 * }
 * * AVAILABLE ACTION TYPES:
 * * 1. MODIFY_STAT
 * Used for passive stat changes (e.g., Heavy Armor, Cumbersome Weapons).
 * { action_type: "MODIFY_STAT", details: { stat: "Evasion" | "traits.finesse", value: -1 } }
 * * 2. MODIFY_MECHANIC
 * Used for rules that alter dice math or roll logic.
 * { action_type: "MODIFY_MECHANIC", mechanic: "ATTACK_BONUS", value: 1 }       // Reliable (+1 to Hit)
 * { action_type: "MODIFY_MECHANIC", mechanic: "DAMAGE_ADVANTAGE" }              // Powerful/Massive (Roll extra dmg die, drop low)
 * * 3. ACTION_OPTION
 * Used for abilities that cost a resource to trigger an effect.
 * { 
 * action_type: "ACTION_OPTION", 
 * cost: { type: "stress", value: 1 }, 
 * effect: "ADD_TARGET"  // Quick (Mark Stress to target extra creature)
 * }
 * * 4. ALT_PROFILE
 * Used for weapons with versatile traits (e.g., Scepter using Presence).
 * { 
 * action_type: "ALT_PROFILE", 
 * details: { trait: "presence", range: "Melee", damage_die: "1d8" } 
 * }
 * * 5. NARRATIVE_EFFECT
 * Used for non-mechanical flair or complex logic handled by GM fiat.
 * { action_type: "NARRATIVE_EFFECT", description: "Weapon returns to hand immediately." }
 */

const WEAPON_LIBRARY = {
    // --- PHYSICAL TIER 1 ---
    "Battleaxe": {
        name: "Battleaxe", tier: 1, type: "Physical", range: "Melee", burden: "Two-Handed",
        damage_die: "1d10", flat_bonus: 3, trait: "strength", feature: null
    },
    "Broadsword": {
        name: "Broadsword", tier: 1, type: "Physical", range: "Melee", burden: "One-Handed",
        damage_die: "1d8", flat_bonus: 0, trait: "agility", 
        feature: {
            name: "Reliable", description: "+1 to attack rolls",
            parsed_effect: {
                actions: [{ action_type: "MODIFY_MECHANIC", mechanic: "ATTACK_BONUS", value: 1 }]
            }
        }
    },
    "Crossbow": {
        name: "Crossbow", tier: 1, type: "Physical", range: "Far", burden: "One-Handed",
        damage_die: "1d6", flat_bonus: 1, trait: "finesse", feature: null
    },
    "Cutlass": {
        name: "Cutlass", tier: 1, type: "Physical", range: "Melee", burden: "One-Handed",
        damage_die: "1d8", flat_bonus: 1, trait: "presence", feature: null
    },
    "Dagger": {
        name: "Dagger", tier: 1, type: "Physical", range: "Melee", burden: "One-Handed",
        damage_die: "1d8", flat_bonus: 1, trait: "finesse", feature: null
    },
    "Greatsword": {
        name: "Greatsword", tier: 1, type: "Physical", range: "Melee", burden: "Two-Handed",
        damage_die: "1d10", flat_bonus: 3, trait: "strength", 
        feature: {
            name: "Massive", description: "-1 to Evasion; on hit, roll extra dmg die, drop lowest.",
            parsed_effect: {
                actions: [
                    { action_type: "MODIFY_STAT", details: { stat: "Evasion", value: -1 } },
                    { action_type: "MODIFY_MECHANIC", mechanic: "DAMAGE_ADVANTAGE" }
                ]
            }
        }
    },
    "Halberd": {
        name: "Halberd", tier: 1, type: "Physical", range: "Very Close", burden: "Two-Handed",
        damage_die: "1d10", flat_bonus: 2, trait: "strength", 
        feature: {
            name: "Cumbersome", description: "-1 to Finesse",
            parsed_effect: {
                actions: [{ action_type: "MODIFY_STAT", details: { stat: "traits.finesse", value: -1 } }]
            }
        }
    },
    "Longbow": {
        name: "Longbow", tier: 1, type: "Physical", range: "Very Far", burden: "Two-Handed",
        damage_die: "1d8", flat_bonus: 3, trait: "agility", 
        feature: {
            name: "Cumbersome", description: "-1 to Finesse",
            parsed_effect: {
                actions: [{ action_type: "MODIFY_STAT", details: { stat: "traits.finesse", value: -1 } }]
            }
        }
    },
    "Longsword": {
        name: "Longsword", tier: 1, type: "Physical", range: "Melee", burden: "Two-Handed",
        damage_die: "1d8", flat_bonus: 3, trait: "agility", feature: null
    },
    "Mace": {
        name: "Mace", tier: 1, type: "Physical", range: "Melee", burden: "One-Handed",
        damage_die: "1d8", flat_bonus: 1, trait: "strength", feature: null
    },
    "Quarterstaff": {
        name: "Quarterstaff", tier: 1, type: "Physical", range: "Melee", burden: "Two-Handed",
        damage_die: "1d10", flat_bonus: 3, trait: "instinct", feature: null
    },
    "Rapier": {
        name: "Rapier", tier: 1, type: "Physical", range: "Melee", burden: "One-Handed",
        damage_die: "1d8", flat_bonus: 0, trait: "presence", 
        feature: {
            name: "Quick", description: "Mark Stress to target extra creature.",
            parsed_effect: {
                actions: [{ action_type: "ACTION_OPTION", cost: { type: "stress", value: 1 }, effect: "ADD_TARGET" }]
            }
        }
    },
    "Shortbow": {
        name: "Shortbow", tier: 1, type: "Physical", range: "Far", burden: "Two-Handed",
        damage_die: "1d6", flat_bonus: 3, trait: "agility", feature: null
    },
    "Spear": {
        name: "Spear", tier: 1, type: "Physical", range: "Very Close", burden: "Two-Handed",
        damage_die: "1d10", flat_bonus: 2, trait: "finesse", 
        feature: {
            name: "Cumbersome", description: "-1 to Finesse",
            parsed_effect: {
                actions: [{ action_type: "MODIFY_STAT", details: { stat: "traits.finesse", value: -1 } }]
            }
        }
    },
    "Warhammer": {
        name: "Warhammer", tier: 1, type: "Physical", range: "Melee", burden: "Two-Handed",
        damage_die: "1d12", flat_bonus: 3, trait: "strength", 
        feature: {
            name: "Heavy", description: "-1 to Evasion",
            parsed_effect: {
                actions: [{ action_type: "MODIFY_STAT", details: { stat: "Evasion", value: -1 } }]
            }
        }
    },

    // --- MAGIC TIER 1 ---
    "Arcane Gauntlets": {
        name: "Arcane Gauntlets", tier: 1, type: "Magic", range: "Melee", burden: "Two-Handed",
        damage_die: "1d10", flat_bonus: 3, trait: "strength", feature: null
    },
    "Dualstaff": {
        name: "Dualstaff", tier: 1, type: "Magic", range: "Far", burden: "Two-Handed",
        damage_die: "1d6", flat_bonus: 3, trait: "instinct", feature: null
    },
    "Glowing Rings": {
        name: "Glowing Rings", tier: 1, type: "Magic", range: "Very Close", burden: "Two-Handed",
        damage_die: "1d10", flat_bonus: 1, trait: "agility", feature: null
    },
    "Greatstaff": {
        name: "Greatstaff", tier: 1, type: "Magic", range: "Very Far", burden: "Two-Handed",
        damage_die: "1d6", flat_bonus: 0, trait: "knowledge", 
        feature: {
            name: "Powerful", description: "On hit, roll extra dmg die, drop lowest.",
            parsed_effect: {
                actions: [{ action_type: "MODIFY_MECHANIC", mechanic: "DAMAGE_ADVANTAGE" }]
            }
        }
    },
    "Hallowed Axe": {
        name: "Hallowed Axe", tier: 1, type: "Magic", range: "Melee", burden: "One-Handed",
        damage_die: "1d8", flat_bonus: 1, trait: "strength", feature: null
    },
    "Hand Runes": {
        name: "Hand Runes", tier: 1, type: "Magic", range: "Very Close", burden: "One-Handed",
        damage_die: "1d10", flat_bonus: 0, trait: "instinct", feature: null
    },
    "Returning Blade": {
        name: "Returning Blade", tier: 1, type: "Magic", range: "Close", burden: "One-Handed",
        damage_die: "1d8", flat_bonus: 0, trait: "finesse", 
        feature: {
            name: "Returning", description: "Returns to hand after thrown.",
            parsed_effect: {
                actions: [{ action_type: "NARRATIVE_EFFECT", description: "Weapon returns to hand immediately." }]
            }
        }
    },
    "Scepter": {
        name: "Scepter", tier: 1, type: "Magic", range: "Far", burden: "Two-Handed",
        damage_die: "1d6", flat_bonus: 0, trait: "presence", 
        feature: {
            name: "Versatile", description: "Can use Presence/Melee/d8.",
            parsed_effect: {
                actions: [{ action_type: "ALT_PROFILE", details: { trait: "presence", range: "Melee", damage_die: "1d8" } }]
            }
        }
    },
    "Shortstaff": {
        name: "Shortstaff", tier: 1, type: "Magic", range: "Close", burden: "One-Handed",
        damage_die: "1d8", flat_bonus: 1, trait: "instinct", feature: null
    },
    "Wand": {
        name: "Wand", tier: 1, type: "Magic", range: "Far", burden: "One-Handed",
        damage_die: "1d6", flat_bonus: 1, trait: "knowledge", feature: null
    }
};

// Preserve Armor Library
const ARMOR_LIBRARY = {
    "Chainmail": {
        name: "Chainmail Armor", tier: 1, base_score: 4, base_thresholds: { major: 7, severe: 15 },
        feature: { 
            name: "Heavy", 
            description: "-1 to Evasion",
            passive: true, 
            effect: { stat: "evasion", value: -1 } 
        }
    },
    "Gambeson": {
        name: "Gambeson Armor", tier: 1, base_score: 3, base_thresholds: { major: 5, severe: 11 },
        feature: { 
            name: "Flexible", 
            description: "+1 to Evasion",
            passive: true, 
            effect: { stat: "evasion", value: 1 } 
        }
    },
    "Leather": {
        name: "Leather Armor", tier: 1, base_score: 3, base_thresholds: { major: 6, severe: 13 },
        feature: null
    },
    "Full Plate": {
        name: "Full Plate Armor", tier: 1, base_score: 4, base_thresholds: { major: 8, severe: 17 },
        feature: { 
            name: "Very Heavy", 
            description: "-2 to Evasion",
            passive: true, 
            effect: { stat: "evasion", value: -2 } 
        }
    }
};