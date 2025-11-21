/* * --- ANCESTRY & COMMUNITY LIBRARY PARSED EFFECT REFERENCE ---
 * This library uses a 'parsed_effect' object to define features granted by
 * a character's lineage (Ancestry) and upbringing (Community).
 *
 * SCHEMA:
 * "Key": {
 * name: "String",
 * description: "String",
 * features: [
 * {
 * name: "String",
 * type: "PASSIVE" | "REACTION" | "PASSIVE_REACTION",
 * description: "String",
 * trigger: "ON_TAKE_DAMAGE" | "ON_ROLL" | "SESSION_START",
 * trigger_criteria: { 
 * threshold: "MINOR"|"MAJOR"|"SEVERE", 
 * damage_type: "physical"|"magic" 
 * },
 * cost: { type: "stress"|"hope", value: N },
 * parsed_effect: {
 * actions: [ { action_type: "TYPE", ...details } ]
 * }
 * }
 * ]
 * }
 *
 * AVAILABLE ACTION TYPES:
 * 1. STAT MODIFICATION (Hydration Time)
 * { action_type: "MODIFY_STAT", details: { stat: "max_hp" | "max_stress", value: 1 } }
 * { action_type: "MODIFY_STAT", details: { stat: "evasion", value: 1 } }
 *
 * 2. DAMAGE MITIGATION (Reaction Time)
 * { action_type: "PREVENT_HP_MARK" }           // Dwarf (Thick Skin)
 * { action_type: "HALVE_DAMAGE" }              // Dwarf (Increased Fortitude)
 * { action_type: "REDUCE_SEVERITY", value: 1 } // General mitigation
 *
 * 3. ROLL MANIPULATION
 * { action_type: "REROLL_DICE", condition: "1s" } // Halfling
 * { action_type: "GAIN_ADVANTAGE", condition: "Knowledge rolls" } // Loreborne
 *
 * 4. NARRATIVE
 * { action_type: "NARRATIVE_EFFECT", description: "Can communicate with plants." }
 */

/* --- ANCESTRY & COMMUNITY LIBRARY ---
 * Complete SRD v1.0 Data
 */

const ANCESTRY_LIBRARY = {
    "Clank": {
        name: "Clank",
        description: "Sentient mechanical beings built from various materials.",
        features: [
            {
                name: "Purposeful Design",
                type: "PASSIVE",
                description: "+1 to a chosen Experience (Narrative).",
                parsed_effect: { actions: [{ action_type: "NARRATIVE_EFFECT", description: "+1 to one Experience." }] }
            },
            {
                name: "Efficient",
                type: "PASSIVE",
                description: "Treat Short Rest as Long Rest for downtime moves.",
                parsed_effect: { actions: [{ action_type: "MODIFY_MECHANIC", mechanic: "SHORT_REST_AS_LONG" }] }
            }
        ]
    },
    "Drakona": {
        name: "Drakona",
        description: "Wingless dragonkin with elemental breath.",
        features: [
            {
                name: "Scales",
                type: "REACTION",
                description: "When taking Severe damage, mark Stress to mark 1 fewer HP.",
                trigger: "ON_TAKE_DAMAGE",
                trigger_criteria: { threshold: "SEVERE" },
                cost: { type: "stress", value: 1 },
                parsed_effect: { actions: [{ action_type: "REDUCE_SEVERITY", value: 1 }] }
            },
            {
                name: "Elemental Breath",
                type: "ACTION",
                description: "Breath weapon (Very Close). Deals d8 magic damage.",
                range: "Very Close",
                parsed_effect: { actions: [{ action_type: "WEAPON_ATTACK", damage_die: "1d8", type: "magic", trait: "proficiency" }] }
            }
        ]
    },
    "Dwarf": {
        name: "Dwarf",
        description: "Sturdy humanoids with dense musculature.",
        features: [
            {
                name: "Thick Skin",
                type: "REACTION",
                description: "When taking Minor damage, mark 2 Stress instead of HP.",
                trigger: "ON_TAKE_DAMAGE",
                trigger_criteria: { threshold: "MINOR" },
                cost: { type: "stress", value: 2 },
                parsed_effect: { actions: [{ action_type: "PREVENT_HP_MARK" }] }
            },
            {
                name: "Increased Fortitude",
                type: "REACTION",
                description: "Spend 3 Hope to halve incoming physical damage.",
                trigger: "ON_TAKE_DAMAGE",
                trigger_criteria: { damage_type: "physical" },
                cost: { type: "hope", value: 3 },
                parsed_effect: { actions: [{ action_type: "HALVE_DAMAGE" }] }
            }
        ]
    },
    "Elf": {
        name: "Elf",
        description: "Tall humanoids with keen senses and celestial trance.",
        features: [
            {
                name: "Quick Reactions",
                type: "ACTION_OPTION",
                description: "Mark Stress to gain Advantage on a Reaction Roll.",
                trigger: "ON_REACTION_ROLL",
                cost: { type: "stress", value: 1 },
                parsed_effect: { actions: [{ action_type: "GAIN_ADVANTAGE" }] }
            },
            {
                name: "Celestial Trance",
                type: "PASSIVE",
                description: "Gain an additional downtime move during rests.",
                parsed_effect: { actions: [{ action_type: "GRANT_ABILITY", ability: "EXTRA_DOWNTIME_MOVE" }] }
            }
        ]
    },
    "Faerie": {
        name: "Faerie",
        description: "Winged insectile humanoids.",
        features: [
            {
                name: "Luckbender",
                type: "REACTION",
                description: "Spend 3 Hope to reroll Duality Dice (Self or Ally).",
                trigger: "ON_ROLL",
                cost: { type: "hope", value: 3 },
                parsed_effect: { actions: [{ action_type: "REROLL_DICE", target: "SELF_OR_ALLY" }] }
            },
            {
                name: "Wings",
                type: "PASSIVE_REACTION",
                description: "Can fly. While flying, mark Stress for +2 Evasion vs Attack.",
                trigger: "ON_TARGETED_BY_ATTACK",
                condition: "Flying",
                cost: { type: "stress", value: 1 },
                parsed_effect: { 
                    passives: [{ action_type: "GRANT_ABILITY", ability: "FLIGHT" }],
                    actions: [{ action_type: "MODIFY_STAT", stat: "Evasion", value: 2, duration: "CURRENT_ATTACK" }] 
                }
            }
        ]
    },
    "Faun": {
        name: "Faun",
        description: "Caprine humanoids with powerful legs.",
        features: [
            {
                name: "Caprine Leap",
                type: "PASSIVE",
                description: "Leap to Close range without rolling.",
                parsed_effect: { actions: [{ action_type: "MODIFY_MECHANIC", mechanic: "MOVEMENT_MODE", value: "LEAP_CLOSE" }] }
            },
            {
                name: "Kick",
                type: "ACTION_OPTION",
                description: "On melee hit, mark Stress for +2d6 dmg and Knockback.",
                trigger: "ON_SUCCESSFUL_ATTACK",
                range: "Melee",
                cost: { type: "stress", value: 1 },
                parsed_effect: { actions: [{ action_type: "ADD_DAMAGE_DIE", value: "2d6" }, { action_type: "KNOCKBACK", range: "Very Close" }] }
            }
        ]
    },
    "Firbolg": {
        name: "Firbolg",
        description: "Bovine humanoids of immense strength.",
        features: [
            {
                name: "Charge",
                type: "ACTION_OPTION",
                description: "On successful rush (Far -> Melee), mark Stress to deal 1d12 dmg to all in Melee.",
                trigger: "ON_MOVE_ENGAGE",
                cost: { type: "stress", value: 1 },
                parsed_effect: { actions: [{ action_type: "DEAL_DAMAGE", damage_string: "1d12", target: "ALL_IN_MELEE" }] }
            },
            {
                name: "Unshakable",
                type: "REACTION",
                description: "When marking Stress, roll d6. On 6, ignore it.",
                trigger: "ON_MARK_STRESS",
                parsed_effect: { actions: [{ action_type: "PREVENT_STRESS", chance: 0.16 }] }
            }
        ]
    },
    "Fungril": {
        name: "Fungril",
        description: "Mushroom-folk connected by mycelial networks.",
        features: [
            {
                name: "Fungril Network",
                type: "ACTION",
                description: "Instinct (12) to communicate distantly.",
                parsed_effect: { actions: [{ action_type: "NARRATIVE_EFFECT", description: "Long-range communication." }] }
            },
            {
                name: "Death Connection",
                type: "ACTION",
                description: "Touch corpse, mark Stress to extract memory.",
                cost: { type: "stress", value: 1 },
                parsed_effect: { actions: [{ action_type: "NARRATIVE_EFFECT", description: "Read corpse memory." }] }
            }
        ]
    },
    "Galapa": {
        name: "Galapa",
        description: "Turtle-folk with natural armor.",
        features: [
            {
                name: "Shell",
                type: "PASSIVE",
                description: "+Proficiency to Damage Thresholds.",
                parsed_effect: { passives: [{ action_type: "MODIFY_STAT", stat: "Thresholds", value_key: "proficiency" }] }
            },
            {
                name: "Retract",
                type: "ACTION",
                description: "Mark Stress to retract. Resist Physical, Disadvantage on Actions, Cannot Move.",
                cost: { type: "stress", value: 1 },
                parsed_effect: { 
                    actions: [
                        { action_type: "APPLY_CONDITION", condition: "Retracted" },
                        { action_type: "GAIN_RESISTANCE", type: "physical" }
                    ] 
                }
            }
        ]
    },
    "Giant": {
        name: "Giant",
        description: "Towering humanoids.",
        features: [
            {
                name: "Endurance",
                type: "PASSIVE",
                description: "+1 Max HP.",
                parsed_effect: { passives: [{ action_type: "MODIFY_STAT", stat: "max_hp", value: 1 }] }
            },
            {
                name: "Reach",
                type: "PASSIVE",
                description: "Melee range becomes Very Close.",
                parsed_effect: { passives: [{ action_type: "MODIFY_MECHANIC", mechanic: "MELEE_RANGE_EXTEND", value: "Very Close" }] }
            }
        ]
    },
    "Goblin": {
        name: "Goblin",
        description: "Small, keen-sensed humanoids.",
        features: [
            {
                name: "Surefooted",
                type: "PASSIVE",
                description: "Ignore disadvantage on Agility rolls.",
                parsed_effect: { passives: [{ action_type: "IGNORE_DISADVANTAGE", condition: "Agility" }] }
            },
            {
                name: "Danger Sense",
                type: "REACTION",
                description: "Once/rest, mark Stress to force adversary reroll vs you/ally.",
                limit: "ONCE_PER_REST",
                cost: { type: "stress", value: 1 },
                parsed_effect: { actions: [{ action_type: "FORCE_REROLL", target: "ADVERSARY" }] }
            }
        ]
    },
    "Halfling": {
        name: "Halfling",
        description: "Small folk with luck and optimism.",
        features: [
            {
                name: "Luckbringer",
                type: "PASSIVE",
                description: "Start session with +1 Hope for whole party.",
                trigger: "SESSION_START",
                parsed_effect: { actions: [{ action_type: "GAIN_HOPE", target: "ALL_PARTY", value: 1 }] }
            },
            {
                name: "Internal Compass",
                type: "PASSIVE",
                description: "Reroll Hope Die if it is a 1.",
                parsed_effect: { passives: [{ action_type: "REROLL_DICE", condition: "Hope Die == 1" }] }
            }
        ]
    },
    "Human": {
        name: "Human",
        description: "Adaptable and ambitious.",
        features: [
            {
                name: "High Stamina",
                type: "PASSIVE",
                description: "+1 Max Stress.",
                parsed_effect: { passives: [{ action_type: "MODIFY_STAT", stat: "max_stress", value: 1 }] }
            },
            {
                name: "Adaptability",
                type: "REACTION",
                description: "Mark Stress to reroll failed Experience roll.",
                cost: { type: "stress", value: 1 },
                parsed_effect: { actions: [{ action_type: "REROLL_DICE", condition: "Experience Roll" }] }
            }
        ]
    },
    "Infernis": {
        name: "Infernis",
        description: "Demonic lineage with horns and tails.",
        features: [
            {
                name: "Fearless",
                type: "REACTION",
                description: "Mark 2 Stress to change Fear Roll to Hope Roll.",
                cost: { type: "stress", value: 2 },
                parsed_effect: { actions: [{ action_type: "CONVERT_RESULT", from: "Fear", to: "Hope" }] }
            },
            {
                name: "Dread Visage",
                type: "PASSIVE",
                description: "Advantage on Intimidation.",
                parsed_effect: { passives: [{ action_type: "GAIN_ADVANTAGE", condition: "Intimidate" }] }
            }
        ]
    },
    "Katari": {
        name: "Katari",
        description: "Feline humanoids.",
        features: [
            {
                name: "Feline Instincts",
                type: "ACTION_OPTION",
                description: "Spend 2 Hope to reroll Hope Die on Agility Roll.",
                cost: { type: "hope", value: 2 },
                parsed_effect: { actions: [{ action_type: "REROLL_DICE", die: "HOPE", condition: "Agility" }] }
            },
            {
                name: "Retracting Claws",
                type: "ACTION",
                description: "Agility Attack (Melee). Success = Vulnerable.",
                parsed_effect: { actions: [{ action_type: "WEAPON_ATTACK", trait: "agility", effect: "VULNERABLE" }] }
            }
        ]
    },
    "Orc": {
        name: "Orc",
        description: "Strong, tusked humanoids.",
        features: [
            {
                name: "Sturdy",
                type: "PASSIVE",
                description: "While at 1 HP, attacks against you have Disadvantage.",
                parsed_effect: { passives: [{ action_type: "IMPOSE_DISADVANTAGE", condition: "Current HP == 1" }] }
            },
            {
                name: "Tusks",
                type: "ACTION_OPTION",
                description: "On melee hit, spend Hope for +1d6 dmg.",
                trigger: "ON_SUCCESSFUL_ATTACK",
                range: "Melee",
                cost: { type: "hope", value: 1 },
                parsed_effect: { actions: [{ action_type: "ADD_DAMAGE_DIE", value: "1d6" }] }
            }
        ]
    },
    "Ribbet": {
        name: "Ribbet",
        description: "Frog-folk.",
        features: [
            {
                name: "Amphibious",
                type: "PASSIVE",
                description: "Breathe underwater.",
                parsed_effect: { passives: [{ action_type: "GRANT_ABILITY", ability: "WATER_BREATHING" }] }
            },
            {
                name: "Long Tongue",
                type: "ACTION",
                description: "Mark Stress. Finesse Attack (Close), d12 physical.",
                cost: { type: "stress", value: 1 },
                parsed_effect: { actions: [{ action_type: "WEAPON_ATTACK", trait: "finesse", range: "Close", damage_die: "1d12" }] }
            }
        ]
    },
    "Simiah": {
        name: "Simiah",
        description: "Monkey/Ape-folk.",
        features: [
            {
                name: "Natural Climber",
                type: "PASSIVE",
                description: "Advantage on climbing.",
                parsed_effect: { passives: [{ action_type: "GAIN_ADVANTAGE", condition: "Climbing" }] }
            },
            {
                name: "Nimble",
                type: "PASSIVE",
                description: "+1 Evasion.",
                parsed_effect: { passives: [{ action_type: "MODIFY_STAT", stat: "Evasion", value: 1 }] }
            }
        ]
    }
};

const COMMUNITY_LIBRARY = {
    "Highborne": {
        name: "Highborne",
        description: "Wealthy and elite upbringing.",
        features: [{
            name: "Privilege", type: "PASSIVE", description: "Advantage on negotiation/consorting.",
            parsed_effect: { actions: [{ action_type: "GAIN_ADVANTAGE", condition: "Social/Commerce" }] }
        }]
    },
    "Loreborne": {
        name: "Loreborne",
        description: "Academic or political upbringing.",
        features: [{
            name: "Well-Read", type: "PASSIVE", description: "Advantage on history/culture/politics.",
            parsed_effect: { actions: [{ action_type: "GAIN_ADVANTAGE", condition: "Knowledge" }] }
        }]
    },
    "Orderborne": {
        name: "Orderborne",
        description: "Disciplined or religious upbringing.",
        features: [{
            name: "Dedicated", type: "ACTION", description: "Once/rest, roll d20 as Hope Die.",
            limit: "ONCE_PER_REST",
            parsed_effect: { actions: [{ action_type: "MODIFY_MECHANIC", mechanic: "HOPE_DIE_SIZE", value: "d20" }] }
        }]
    },
    "Ridgeborne": {
        name: "Ridgeborne",
        description: "Mountain or cliff dwelling.",
        features: [{
            name: "Steady", type: "PASSIVE", description: "Advantage on climbing/traversal.",
            parsed_effect: { actions: [{ action_type: "GAIN_ADVANTAGE", condition: "Traversal" }] }
        }]
    },
    "Seaborne": {
        name: "Seaborne",
        description: "Life on the water.",
        features: [{
            name: "Know the Tide", type: "PASSIVE_REACTION", description: "Gain tokens on Fear rolls. Spend for +1 to rolls.",
            resource_mechanic: { type: "token", id: "tide_tokens", max: "LEVEL" },
            parsed_effect: { passives: [{ action_type: "GAIN_TOKEN_ON_FEAR" }] }
        }]
    },
    "Slyborne": {
        name: "Slyborne",
        description: "Criminal or illicit background.",
        features: [{
            name: "Scoundrel", type: "PASSIVE", description: "Advantage on criminal interactions/hiding.",
            parsed_effect: { actions: [{ action_type: "GAIN_ADVANTAGE", condition: "Criminal/Stealth" }] }
        }]
    },
    "Underborne": {
        name: "Underborne",
        description: "Subterranean life.",
        features: [{
            name: "Low-Light Living", type: "PASSIVE", description: "Advantage on hiding/perception in dark.",
            parsed_effect: { actions: [{ action_type: "GAIN_ADVANTAGE", condition: "Darkness" }] }
        }]
    },
    "Wanderborne": {
        name: "Wanderborne",
        description: "Nomadic life.",
        features: [{
            name: "Nomadic Pack", type: "ACTION", description: "Once/session, spend Hope to find useful item.",
            limit: "ONCE_PER_SESSION",
            cost: { type: "hope", value: 1 },
            parsed_effect: { actions: [{ action_type: "GAIN_RESOURCE", resource: "Mundane Item" }] }
        }]
    },
    "Wildborne": {
        name: "Wildborne",
        description: "Forest dwelling.",
        features: [{
            name: "Lightfoot", type: "PASSIVE", description: "Advantage on silent movement.",
            parsed_effect: { actions: [{ action_type: "GAIN_ADVANTAGE", condition: "Stealth Move" }] }
        }]
    }
};