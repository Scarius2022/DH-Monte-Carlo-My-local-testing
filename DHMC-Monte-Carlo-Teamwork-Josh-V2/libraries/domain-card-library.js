// --- DOMAIN CARD ACTION LEXICON ---
// This object serves as the single source of truth for all PC Domain Card effects.
// The key is the exact card name (case-sensitive) as it appears in premade_characters.json loadouts.
// The library is organized by Domain, as per the SRD.
/* * --- DOMAIN CARD LIBRARY PARSED EFFECT REFERENCE ---
 * This library uses a 'parsed_effect' object to define mechanical capabilities
 * for Domain Cards (Abilities, Spells, Grimoires).
 *
 * SCHEMA:
 * "Card Name": {
 * name: "String",
 * domain: "String",
 * level: Number,
 * type: "Ability" | "Spell" | "Grimoire",
 * recall_cost: Number,
 * description: "String",
 * parsed_effect: {
 * type: "action" | "reaction" | "passive" | "action_and_passive",
 * trigger: "ON_XXX" (Required for reactions/passives),
 * condition: "String" (Narrative or logic check),
 * range: "Melee" | "Close" | "Far" | "Very Far" | "Self",
 * cost: { type: "hope"|"stress"|"token", value: N|"X" },
 * limit: "String" (e.g. "Once per rest"),
 * token_mechanic: { type: "Stat"|"Trait", refresh: "rest"|"session" },
 * actions: [ { action_type: "TYPE", ...details } ],
 * spells: [ ... ] (For Grimoires: Array of sub-objects with name/type/actions)
 * }
 * }
 *
 * AVAILABLE ACTION TYPES:
 * 1. ROLLS & CHECKS
 * { action_type: "SPELLCAST_ROLL", difficulty: N, target: "PRIMARY_TARGET"|"ALL_IN_RANGE", details: { on_success: [], on_fail: [] } }
 * { action_type: "WEAPON_ATTACK", details: { on_success: [] } }
 * { action_type: "INSTINCT_ROLL" | "PRESENCE_ROLL", difficulty: N, details: { ... } }
 *
 * 2. DAMAGE & HEALING
 * { action_type: "DEAL_DAMAGE", damage_string: "XdY+Z", use_proficiency: true/false, is_direct: true/false }
 * { action_type: "HEAL_TARGET" | "HEAL_SELF" | "HEAL_HP" | "HEAL_STRESS", value: N, heal_string: "X HP/Stress" }
 * { action_type: "REDUCE_DAMAGE", bonus_die: "1d8" }
 * { action_type: "REDUCE_SEVERITY", value: 1 }
 *
 * 3. STATE & CONDITIONS
 * { action_type: "APPLY_CONDITION", condition: "String", duration_text: "String" }
 * { action_type: "GAIN_ADVANTAGE" | "GAIN_HOPE" | "GAIN_FEAR" }
 * { action_type: "MODIFY_STAT", stat: "Evasion"|"Armor Score", bonus: N }
 * { action_type: "MODIFY_ROLL", bonus: N }
 *
 * 4. SPECIAL MECHANICS
 * { action_type: "REROLL_DICE", condition: "1s or 2s" }
 * { action_type: "CLEAVE_ATTACK", num_targets: N }
 * { action_type: "INTERCEPT_DAMAGE", target_self: true }
 * { action_type: "SUMMON_FAMILIAR" }
 * { action_type: "CREATE_HAZARD" }
 * { action_type: "CHOICE", options: [ { action_type... } ] }
 * { action_type: "CONDITIONAL_EFFECT", condition: "String", details: { action_type... } }
 * { action_type: "APPLY_PASSIVE_EFFECT", duration_text: "String", details: { ... } }
 * { action_type: "MULTI_ACTION", actions: [ ... ] }
 *
 * 5. NARRATIVE
 * { action_type: "NARRATIVE_EFFECT", description: "String" }
 *
 * COMMON TRIGGERS:
 * ON_TAKE_DAMAGE, ON_TAKE_SEVERE_DAMAGE, ON_DAMAGE_ROLL
 * ON_SUCCESSFUL_ATTACK, BEFORE_ATTACK_ROLL
 * ON_TARGETED_BY_ATTACK, ON_DEAL_HP
 * ON_ATTACK, ON_ROLL, ON_ACTION
 * BEFORE_SPELLCAST_ROLL, ON_DEAL_DAMAGE
 * ON_ALLY_ACTION_ROLL, ON_ALLY_TAKE_DAMAGE
 */

const DOMAIN_CARD_LIBRARY = {

    // --- ARCANA DOMAIN (SRD p. 119) ---

    "Rune Ward": {
        "name": "Rune Ward",
        "domain": "Arcana",
        "level": 1,
        "type": "Spell",
        "recall_cost": 0,
        "description": "You have a deeply personal trinket... The ward’s holder can spend a Hope to reduce incoming damage by 1d8. If the Ward Die result is 8, the ward’s power ends...",
        "parsed_effect": {
            "trigger": "ON_TAKE_DAMAGE",
            "type": "reaction",
            "cost": { "type": "hope", "value": 1 },
            "range": "Self",
            "actions": [
                {
                    "action_type": "REDUCE_DAMAGE",
                    "bonus_die": "1d8",
                    "details": "If 1d8 rolls 8, ward's power ends. Needs recharge at rest."
                }
            ]
        }
    },
    "Unleash Chaos": {
        "name": "Unleash Chaos",
        "domain": "Arcana",
        "level": 1,
        "type": "Spell",
        "recall_cost": 1,
        "description": "At the beginning of a session, place a number of tokens equal to your Spellcast trait on this card... Make a Spellcast Roll against a target within Far range and spend any number of tokens... On a success, roll a number of d10s equal to the tokens you spent and deal that much magic damage...",
        "parsed_effect": {
            "type": "action",
            "range": "Far",
            "token_mechanic": {
                "type": "Spellcast trait",
                "refresh": "session_start"
            },
            "actions": [
                {
                    "action_type": "SPELLCAST_ROLL",
                    "target": "PRIMARY_TARGET",
                    "cost": { "type": "token", "value": "X" },
                    "details": {
                        "on_success": [
                            {
                                "action_type": "DEAL_DAMAGE",
                                "damage_string": "Xd10 mag",
                                "details": "X is the number of tokens spent."
                            }
                        ]
                    }
                },
                {
                    "action_type": "REPLENISH_TOKENS",
                    "cost": { "type": "stress", "value": 1 }
                }
            ]
        }
    },
    "Wall Walk": {
        "name": "Wall Walk",
        "domain": "Arcana",
        "level": 1,
        "type": "Spell",
        "recall_cost": 1,
        "description": "Spend a Hope to allow a creature you can touch to climb on walls and ceilings as easily as walking on the ground. This lasts until the end of the scene or you cast Wall Walk again",
        "parsed_effect": {
            "type": "action",
            "range": "Melee",
            "cost": { "type": "hope", "value": 1 },
            "actions": [
                {
                    "action_type": "APPLY_CONDITION",
                    "target": "ALLY_TARGET",
                    "condition": "Wall Walking",
                    "duration_text": "until end of scene or cast again"
                }
            ]
        }
    },
    "Cinder Grasp": {
        "name": "Cinder Grasp",
        "domain": "Arcana",
        "level": 2,
        "type": "Spell",
        "recall_cost": 1,
        "description": "Make a Spellcast Roll against a target within Melee range. On a success, the target instantly bursts into flames, takes 1d20+3 magic damage, and is temporarily lit On Fire. When a creature acts while On Fire, they must take an extra 2d6 magic damage if they are still On Fire at the end of their action.",
        "parsed_effect": {
            "type": "action",
            "range": "Melee",
            "actions": [
                {
                    "action_type": "SPELLCAST_ROLL",
                    "target": "PRIMARY_TARGET",
                    "details": {
                        "on_success": [
                            {
                                "action_type": "DEAL_DAMAGE",
                                "damage_string": "1d20+3 mag"
                            },
                            {
                                "action_type": "APPLY_CONDITION",
                                "condition": "On Fire",
                                "duration_text": "temporarily",
                                "details": "Takes 2d6 magic damage at end of its action."
                            }
                        ]
                    }
                }
            ]
        }
    },
    "Floating Eye": {
        "name": "Floating Eye",
        "domain": "Arcana",
        "level": 2,
        "type": "Spell",
        "recall_cost": 0,
        "description": "Spend a Hope to create a single, small floating orb that you can move anywhere within Very Far range. While this spell is active, you can see through the orb... If the orb takes damage or moves out of range, the spell ends.",
        "parsed_effect": {
            "type": "action",
            "cost": { "type": "hope", "value": 1 },
            "range": "Very Far",
            "actions": [
                {
                    "action_type": "NARRATIVE_EFFECT",
                    "description": "Create a floating eye sensor. Ends if it takes damage or moves out of range."
                }
            ]
        }
    },

    // --- BLADE DOMAIN (SRD p. 121) ---

    "Get Back Up": {
        "name": "Get Back Up",
        "domain": "Blade",
        "level": 1,
        "type": "Ability",
        "recall_cost": 1,
        "description": "When you take Severe damage, you can mark a Stress to reduce the severity by one threshold.",
        "parsed_effect": {
            "trigger": "ON_TAKE_SEVERE_DAMAGE",
            "type": "reaction",
            "cost": { "type": "stress", "value": 1 },
            "range": "Self",
            "actions": [
                {
                    "action_type": "REDUCE_SEVERITY",
                    "value": 1
                }
            ]
        }
    },
    "Not Good Enough": {
        "name": "Not Good Enough",
        "domain": "Blade",
        "level": 1,
        "type": "Ability",
        "recall_cost": 1,
        "description": "When you roll your damage dice, you can reroll any 1s or 2s.",
        "parsed_effect": {
            "trigger": "ON_DAMAGE_ROLL",
            "type": "passive",
            "actions": [
                {
                    "action_type": "REROLL_DICE",
                    "condition": "1s or 2s"
                }
            ]
        }
    },
    "Whirlwind": {
        "name": "Whirlwind",
        "domain": "Blade",
        "level": 1,
        "type": "Ability",
        "recall_cost": 0,
        "description": "When you make a successful attack against a target within Very Close range, you can spend a Hope to use the attack against all other targets within Very Close range. All additional adversaries... take half damage.",
        "parsed_effect": {
            "trigger": "ON_SUCCESSFUL_ATTACK",
            "condition": "Target in Very Close range",
            "type": "reaction",
            "cost": { "type": "hope", "value": 1 },
            "actions": [
                {
                    "action_type": "CLEAVE_ATTACK",
                    "range": "Very Close",
                    "damage_string": "half",
                    "details": "Uses original attack roll against new targets."
                }
            ]
        }
    },
    "A Soldier's Bond": {
        "name": "A Soldier's Bond",
        "domain": "Blade",
        "level": 2,
        "type": "Ability",
        "recall_cost": 1,
        "description": "Once per long rest, when you compliment someone or ask them about something they’re good at, you can both gain 3 Hope.",
        "parsed_effect": {
            "type": "action",
            "limit": "Once per long rest",
            "condition": "Narrative trigger (compliment/ask about skill)",
            "actions": [
                {
                    "action_type": "GAIN_HOPE",
                    "target": "SELF",
                    "value": 3
                },
                {
                    "action_type": "GAIN_HOPE",
                    "target": "ALLY_TARGET",
                    "value": 3
                }
            ]
        }
    },
    "Reckless": {
        "name": "Reckless",
        "domain": "Blade",
        "level": 2,
        "type": "Ability",
        "recall_cost": 1,
        "description": "Mark a Stress to gain advantage on an attack.",
        "parsed_effect": {
            "trigger": "BEFORE_ATTACK_ROLL",
            "type": "action",
            "cost": { "type": "stress", "value": 1 },
            "actions": [
                {
                    "action_type": "GAIN_ADVANTAGE",
                    "duration_text": "for that attack"
                }
            ]
        }
    },

    // --- BONE DOMAIN (SRD p. 122) ---

    "Deft Maneuvers": {
        "name": "Deft Maneuvers",
        "domain": "Bone",
        "level": 1,
        "type": "Ability",
        "recall_cost": 0,
        "description": "Once per rest, mark a Stress to sprint anywhere within Far range without making an Agility Roll... If you end this movement within Melee range of an adversary and immediately make an attack against them, gain a +1 bonus to the attack roll.",
        "parsed_effect": {
            "type": "action",
            "cost": { "type": "stress", "value": 1 },
            "limit": "Once per rest",
            "actions": [
                {
                    "action_type": "MOVE",
                    "range": "Far",
                    "details": "Does not require an Agility Roll."
                },
                {
                    "action_type": "CONDITIONAL_EFFECT",
                    "condition": "End in Melee of adversary and attack immediately",
                    "details": {
                        "action_type": "MODIFY_ROLL",
                        "bonus": 1,
                        "duration_text": "for that attack"
                    }
                }
            ]
        }
    },
    "I See It Coming": {
        "name": "I See It Coming",
        "domain": "Bone",
        "level": 1,
        "type": "Ability",
        "recall_cost": 1,
        "description": "When you're targeted by an attack made from beyond Melee range, you can mark a Stress to roll a d4 and gain a bonus to your Evasion equal to the result against the attack.",
        "parsed_effect": {
            "trigger": "ON_TARGETED_BY_ATTACK",
            "condition": "Attack is from beyond Melee range",
            "type": "reaction",
            "cost": { "type": "stress", "value": 1 },
            "range": "Self",
            "actions": [
                {
                    "action_type": "MODIFY_STAT",
                    "stat": "Evasion",
                    "bonus_die": "1d4",
                    "duration_text": "against that attack"
                }
            ]
        }
    },
    "Untouchable": {
        "name": "Untouchable",
        "domain": "Bone",
        "level": 1,
        "type": "Ability",
        "recall_cost": 1,
        "description": "Gain a bonus to your Evasion equal to half your Agility.",
        "parsed_effect": {
            "type": "passive",
            "actions": [
                {
                    "action_type": "MODIFY_STAT",
                    "stat": "Evasion",
                    "bonus_string": "half Agility",
                    "details": "SRD p. 42 states to round up."
                }
            ]
        }
    },
    "Ferocity": {
        "name": "Ferocity",
        "domain": "Bone",
        "level": 2,
        "type": "Ability",
        "recall_cost": 2,
        "description": "When you cause an adversary to mark 1 or more Hit Points, you can spend 2 Hope to increase your Evasion by the number of Hit Points they marked. This bonus lasts until after the next attack made against you.",
        "parsed_effect": {
            "trigger": "ON_DEAL_HP",
            "type": "reaction",
            "cost": { "type": "hope", "value": 2 },
            "actions": [
                {
                    "action_type": "MODIFY_STAT",
                    "stat": "Evasion",
                    "bonus_string": "HP marked by target",
                    "duration_text": "until after the next attack made against you"
                }
            ]
        }
    },
    "Strategic Approach": {
        "name": "Strategic Approach",
        "domain": "Bone",
        "level": 2,
        "type": "Ability",
        "recall_cost": 1,
        "description": "After a long rest, place a number of tokens equal to your Knowledge on this card (minimum 1). The first time you move within Close range of an adversary and make an attack against them, you can spend one token to choose one...",
        "parsed_effect": {
            "type": "reaction",
            "trigger": "ON_ATTACK",
            "limit": "First time moving into Close range and attacking",
            "cost": { "type": "token", "value": 1 },
            "token_mechanic": {
                "type": "Knowledge",
                "minimum": 1,
                "refresh": "long_rest"
            },
            "actions": [
                {
                    "action_type": "CHOICE",
                    "options": [
                        { "action_type": "GAIN_ADVANTAGE", "details": "On this attack" },
                        { "action_type": "HEAL_STRESS", "target": "ALLY_TARGET", "range": "Melee", "value": 1 },
                        { "action_type": "DEAL_DAMAGE", "bonus_die": "1d8", "details": "On this attack" }
                    ]
                }
            ]
        }
    },

    // --- CODEX DOMAIN (SRD p. 124) ---

    "Book Of Ava": {
        "name": "Book Of Ava",
        "domain": "Codex",
        "level": 1,
        "type": "Grimoire",
        "recall_cost": 2,
        "parsed_effect": {
            "spells": [
                {
                    "name": "Power Push",
                    "type": "action",
                    "range": "Melee",
                    "actions": [
                        {
                            "action_type": "SPELLCAST_ROLL",
                            "target": "PRIMARY_TARGET",
                            "details": {
                                "on_success": [
                                    {
                                        "action_type": "DEAL_DAMAGE",
                                        "damage_string": "1d10+2 mag",
                                        "use_proficiency": true
                                    },
                                    {
                                        "action_type": "KNOCKBACK",
                                        "range": "Far"
                                    }
                                ]
                            }
                        }
                    ]
                },
                {
                    "name": "Tava's Armor",
                    "type": "action",
                    "range": "Melee",
                    "cost": { "type": "hope", "value": 1 },
                    "actions": [
                        {
                            "action_type": "MODIFY_STAT",
                            "target": "ALLY_TARGET",
                            "stat": "Armor Score",
                            "bonus": 1,
                            "duration_text": "until next rest or cast again"
                        }
                    ]
                },
                {
                    "name": "Ice Spike",
                    "type": "action",
                    "range": "Far",
                    "actions": [
                        {
                            "action_type": "SPELLCAST_ROLL",
                            "difficulty": 12,
                            "details": {
                                "on_success": [
                                    {
                                        "action_type": "NARRATIVE_EFFECT",
                                        "description": "Summons a large ice spike. Can be used as a weapon."
                                    }
                                ]
                            }
                        },
                        {
                            "action_type": "SPELLCAST_ROLL",
                            "target": "PRIMARY_TARGET",
                            "details": {
                                "on_success": [
                                    {
                                        "action_type": "DEAL_DAMAGE",
                                        "damage_string": "1d6 phy",
                                        "use_proficiency": true
                                    }
                                ]
                            }
                        }
                    ]
                }
            ]
        }
    },
    "Book Of Illiat": {
        "name": "Book Of Illiat",
        "domain": "Codex",
        "level": 1,
        "type": "Grimoire",
        "recall_cost": 2,
        "parsed_effect": {
            "spells": [
                {
                    "name": "Slumber",
                    "type": "action",
                    "range": "Very Close",
                    "actions": [
                        {
                            "action_type": "SPELLCAST_ROLL",
                            "target": "PRIMARY_TARGET",
                            "details": {
                                "on_success": [
                                    {
                                        "action_type": "APPLY_CONDITION",
                                        "condition": "Asleep",
                                        "duration_text": "until they take damage or GM spends Fear"
                                    }
                                ]
                            }
                        }
                    ]
                },
                {
                    "name": "Arcane Barrage",
                    "type": "action",
                    "cost": { "type": "hope", "value": "X" },
                    "range": "Close",
                    "limit": "Once per rest",
                    "actions": [
                        {
                            "action_type": "DEAL_DAMAGE",
                            "damage_string": "Xd6 mag",
                            "is_direct": false,
                            "details": "X is the number of Hope spent."
                        }
                    ]
                },
                {
                    "name": "Telepathy",
                    "type": "action",
                    "cost": { "type": "hope", "value": 1 },
                    "range": "Self",
                    "actions": [
                        {
                            "action_type": "NARRATIVE_EFFECT",
                            "description": "Open mental communication with one target you can see."
                        }
                    ]
                }
            ]
        }
    },
    "Book Of Tyfar": {
        "name": "Book Of Tyfar",
        "domain": "Codex",
        "level": 1,
        "type": "Grimoire",
        "recall_cost": 2,
        "parsed_effect": {
            "spells": [
                {
                    "name": "Wild Flame",
                    "type": "action",
                    "range": "Melee",
                    "actions": [
                        {
                            "action_type": "SPELLCAST_ROLL",
                            "target": "MULTI_TARGET",
                            "num_targets": 3,
                            "details": {
                                "on_success": [
                                    {
                                        "action_type": "DEAL_DAMAGE",
                                        "damage_string": "2d6 mag"
                                    },
                                    {
                                        "action_type": "DEAL_STRESS",
                                        "value": 1
                                    }
                                ]
                            }
                        }
                    ]
                },
                {
                    "name": "Magic Hand",
                    "type": "action",
                    "range": "Far",
                    "actions": [
                        {
                            "action_type": "NARRATIVE_EFFECT",
                            "description": "Conjure a magical hand with the same size and strength as your own."
                        }
                    ]
                },
                {
                    "name": "Mysterious Mist",
                    "type": "action",
                    "range": "Very Close",
                    "actions": [
                        {
                            "action_type": "SPELLCAST_ROLL",
                            "difficulty": 13,
                            "details": {
                                "on_success": [
                                    {
                                        "action_type": "CREATE_HAZARD",
                                        "description": "Temporary thick fog that heavily obscures."
                                    }
                                ]
                            }
                        }
                    ]
                }
            ]
        }
    },
    "Book Of Sitil": {
        "name": "Book Of Sitil",
        "domain": "Codex",
        "level": 2,
        "type": "Grimoire",
        "recall_cost": 2,
        "parsed_effect": {
            "spells": [
                {
                    "name": "Adjust Appearance",
                    "type": "action",
                    "actions": [
                        {
                            "action_type": "NARRATIVE_EFFECT",
                            "description": "Magically shift appearance and clothing to avoid recognition."
                        }
                    ]
                },
                {
                    "name": "Parallela",
                    "type": "action",
                    "range": "Close",
                    "cost": { "type": "hope", "value": 2 },
                    "actions": [
                        {
                            "action_type": "APPLY_PASSIVE_EFFECT",
                            "target": "ALLY_TARGET",
                            "duration_text": "until next attack",
                            "details": {
                                "trigger": "ON_SUCCESSFUL_ATTACK",
                                "action_type": "CLEAVE_ATTACK",
                                "num_targets": 1,
                                "damage_string": "full",
                                "details": "Hits one additional target in range."
                            }
                        }
                    ]
                },
                {
                    "name": "Illusion",
                    "type": "action",
                    "range": "Close",
                    "actions": [
                        {
                            "action_type": "SPELLCAST_ROLL",
                            "difficulty": 14,
                            "details": {
                                "on_success": [
                                    {
                                        "action_type": "NARRATIVE_EFFECT",
                                        "description": "Create a temporary visual illusion no larger than you. Lasts as long as you look at it. Fails scrutiny within Melee range."
                                    }
                                ]
                            }
                        }
                    ]
                }
            ]
        }
    },
    "Book Of Vagras": {
        "name": "Book Of Vagras",
        "domain": "Codex",
        "level": 2,
        "type": "Grimoire",
        "recall_cost": 2,
        "parsed_effect": {
            "spells": [
                {
                    "name": "Runic Lock",
                    "type": "action",
                    "range": "Melee", 
                    "limit": "Once per rest",
                    "actions": [
                        {
                            "action_type": "SPELLCAST_ROLL",
                            "difficulty": 15,
                            "details": {
                                "on_success": [
                                    {
                                        "action_type": "NARRATIVE_EFFECT",
                                        "description": "Locks an object so only chosen creatures can open it."
                                    }
                                ]
                            }
                        }
                    ]
                },
                {
                    "name": "Arcane Door",
                    "type": "action",
                    "range": "Far",
                    "condition": "No adversaries within Melee range",
                    "cost": { "type": "hope", "value": 1 },
                    "actions": [
                        {
                            "action_type": "SPELLCAST_ROLL",
                            "difficulty": 13,
                            "details": {
                                "on_success": [
                                    {
                                        "action_type": "NARRATIVE_EFFECT",
                                        "description": "Create a one-use portal from your location to a point in Far range you can see."
                                    }
                                ]
                            }
                        }
                    ]
                },
                {
                    "name": "Reveal",
                    "type": "action",
                    "range": "Close",
                    "actions": [
                        {
                            "action_type": "SPELLCAST_ROLL",
                            "details": {
                                "on_success": [
                                    {
                                        "action_type": "NARRATIVE_EFFECT",
                                        "description": "Reveals anything magically hidden within Close range."
                                    }
                                ]
                            }
                        }
                    ]
                }
            ]
        }
    },

    // --- GRACE DOMAIN (SRD p. 126) ---

    "Deft Deceiver": {
        "name": "Deft Deceiver",
        "domain": "Grace",
        "level": 1,
        "type": "Ability",
        "recall_cost": 0,
        "description": "Spend a Hope to gain advantage on a roll to deceive or trick someone into believing a lie you tell them.",
        "parsed_effect": {
            "trigger": "ON_ROLL",
            "condition": "Roll to deceive or trick",
            "type": "action",
            "cost": { "type": "hope", "value": 1 },
            "range": "Self",
            "actions": [
                {
                    "action_type": "GAIN_ADVANTAGE"
                }
            ]
        }
    },
    "Enrapture": {
        "name": "Enrapture",
        "domain": "Grace",
        "level": 1,
        "type": "Spell",
        "recall_cost": 0,
        "description": "Make a Spellcast Roll against a target within Close range. On a success, they become temporarily Enraptured... Once per rest on a success, you can mark a Stress to force the Enraptured target to mark a Stress as well.",
        "parsed_effect": {
            "type": "action",
            "range": "Close",
            "actions": [
                {
                    "action_type": "SPELLCAST_ROLL",
                    "target": "PRIMARY_TARGET",
                    "details": {
                        "on_success": [
                            {
                                "action_type": "APPLY_CONDITION",
                                "condition": "Enraptured",
                                "duration_text": "temporarily"
                            },
                            {
                                "action_type": "CONDITIONAL_EFFECT",
                                "cost": { "type": "stress", "value": 1 },
                                "limit": "Once per rest",
                                "details": {
                                    "action_type": "DEAL_STRESS",
                                    "target": "PRIMARY_TARGET",
                                    "value": 1
                                }
                            }
                        ]
                    }
                }
            ]
        }
    },
    "Inspirational Words": {
        "name": "Inspirational Words",
        "domain": "Grace",
        "level": 1,
        "type": "Ability",
        "recall_cost": 1,
        "description": "After a long rest, place a number of tokens equal to your Presence on this card. When you speak with an ally, you can spend a token... to give them one benefit...",
        "parsed_effect": {
            "type": "action",
            "range": "Self",
            "token_mechanic": {
                "type": "Presence",
                "refresh": "long_rest"
            },
            "actions": [
                {
                    "action_type": "SPEND_TOKEN",
                    "cost": { "type": "token", "value": 1 },
                    "target": "ALLY_TARGET",
                    "details": {
                        "action_type": "CHOICE",
                        "options": [
                            { "action_type": "HEAL_STRESS", "value": 1 },
                            { "action_type": "HEAL_HP", "value": 1 },
                            { "action_type": "GAIN_HOPE", "value": 1 }
                        ]
                    }
                }
            ]
        }
    },
    "Tell No Lies": {
        "name": "Tell No Lies",
        "domain": "Grace",
        "level": 2,
        "type": "Spell",
        "recall_cost": 1,
        "description": "Make a Spellcast Roll against a target within Very Close range. On a success, they can’t lie to you while they remain within Close range... If you ask them a question and they refuse to answer, they must mark a Stress and the effect ends.",
        "parsed_effect": {
            "type": "action",
            "range": "Very Close",
            "actions": [
                {
                    "action_type": "SPELLCAST_ROLL",
                    "target": "PRIMARY_TARGET",
                    "details": {
                        "on_success": [
                            {
                                "action_type": "APPLY_CONDITION",
                                "condition": "Cannot Lie",
                                "duration_text": "while within Close range"
                            }
                        ],
                        "special_trigger": {
                            "condition": "Target refuses to answer a question",
                            "action": "DEAL_STRESS",
                            "value": 1,
                            "details": "Effect ends after."
                        }
                    }
                }
            ]
        }
    },
    "Troublemaker": {
        "name": "Troublemaker",
        "domain": "Grace",
        "level": 2,
        "type": "Ability",
        "recall_cost": 2,
        "description": "When you taunt or provoke a target within Far range, make a Presence Roll against them. Once per rest on a success, roll a number of d4s equal to your Proficiency. The target must mark Stress equal to the highest result rolled.",
        "parsed_effect": {
            "type": "action",
            "range": "Far",
            "limit": "Once per rest",
            "actions": [
                {
                    "action_type": "PRESENCE_ROLL",
                    "target": "PRIMARY_TARGET",
                    "details": {
                        "on_success": [
                            {
                                "action_type": "DEAL_STRESS",
                                "value_string": "Highest of Xd4 (X=Proficiency)"
                            }
                        ]
                    }
                }
            ]
        }
    },

    // --- MIDNIGHT DOMAIN (SRD p. 128) ---

    "Pick and Pull": {
        "name": "Pick and Pull",
        "domain": "Midnight",
        "level": 1,
        "type": "Ability",
        "recall_cost": 0,
        "description": "You have advantage on action rolls to pick nonmagical locks, disarm nonmagical traps, or steal items from a target (either through stealth or by force).",
        "parsed_effect": {
            "type": "passive",
            "actions": [
                {
                    "action_type": "GAIN_ADVANTAGE",
                    "condition": "Rolls to pick nonmagical locks, disarm nonmagical traps, or steal items."
                }
            ]
        }
    },
    "Rain of Blades": {
        "name": "Rain of Blades",
        "domain": "Midnight",
        "level": 1,
        "type": "Spell",
        "recall_cost": 1,
        "description": "Spend a Hope to make a Spellcast Roll and conjure throwing blades that strike out at all targets within Very Close range. Targets you succeed against take d8+2 magic damage using your Proficiency. If a target you hit is Vulnerable, they take an extra 1d8 damage.",
        "parsed_effect": {
            "type": "action",
            "range": "Very Close",
            "cost": { "type": "hope", "value": 1 },
            "actions": [
                {
                    "action_type": "SPELLCAST_ROLL",
                    "target": "ALL_IN_RANGE",
                    "details": {
                        "on_success": [
                            {
                                "action_type": "DEAL_DAMAGE",
                                "damage_string": "1d8+2 mag",
                                "use_proficiency": true
                            },
                            {
                                "action_type": "CONDITIONAL_EFFECT",
                                "condition": "Target is Vulnerable",
                                "details": {
                                    "action_type": "DEAL_DAMAGE",
                                    "bonus_die": "1d8"
                                }
                            }
                        ]
                    }
                }
            ]
        }
    },
    "Uncanny Disguise": {
        "name": "Uncanny Disguise",
        "domain": "Midnight",
        "level": 1,
        "type": "Spell",
        "recall_cost": 0,
        "description": "When you have a few minutes to prepare, you can mark a Stress to don the facade... Place a number of tokens equal to your Spellcast trait on this card. When you take an action while disguised, spend a token... After the action that spends the last token... the disguise drops.",
        "parsed_effect": {
            "type": "action",
            "range": "Self",
            "cost": { "type": "stress", "value": 1 },
            "details": "Requires a few minutes to prepare.",
            "token_mechanic": {
                "type": "Spellcast trait",
                "refresh": "on_cast"
            },
            "actions": [
                {
                    "action_type": "APPLY_CONDITION",
                    "condition": "Disguised",
                    "duration_text": "until tokens are spent"
                },
                {
                    "action_type": "GAIN_ADVANTAGE",
                    "condition": "Presence Rolls to avoid scrutiny"
                }
            ],
            "triggers": [
                {
                    "trigger": "ON_ACTION",
                    "action": "SPEND_TOKEN",
                    "value": 1
                }
            ]
        }
    },
    "Midnight Spirit": {
        "name": "Midnight Spirit",
        "domain": "Midnight",
        "level": 2,
        "type": "Spell",
        "recall_cost": 1,
        "description": "Spend a Hope to summon a humanoid-sized spirit... Make a Spellcast Roll against a target within Very Far range. On a success, the spirit moves into Melee range... Roll a number of d6s equal to your Spellcast trait and deal that much magic damage... The spirit then dissipates.",
        "parsed_effect": {
            "type": "action",
            "cost": { "type": "hope", "value": 1 },
            "actions": [
                {
                    "action_type": "NARRATIVE_EFFECT",
                    "description": "Summon a spirit. Can perform simple tasks."
                },
                {
                    "action_type": "SPELLCAST_ROLL",
                    "range": "Very Far",
                    "target": "PRIMARY_TARGET",
                    "details": {
                        "on_success": [
                            {
                                "action_type": "DEAL_DAMAGE",
                                "damage_string": "Xd6 mag",
                                "details": "X is Spellcast trait. Spirit dissipates."
                            }
                        ]
                    }
                }
            ]
        }
    },
    "Shadowbind": {
        "name": "Shadowbind",
        "domain": "Midnight",
        "level": 2,
        "type": "Spell",
        "recall_cost": 0,
        "description": "Make a Spellcast Roll against all adversaries within Very Close range. Targets you succeed against are temporarily Restrained as their shadow binds them in place.",
        "parsed_effect": {
            "type": "action",
            "range": "Very Close",
            "actions": [
                {
                    "action_type": "SPELLCAST_ROLL",
                    "target": "ALL_IN_RANGE",
                    "details": {
                        "on_success": [
                            {
                                "action_type": "APPLY_CONDITION",
                                "condition": "Restrained",
                                "duration_text": "temporarily"
                            }
                        ]
                    }
                }
            ]
        }
    },

    // --- SAGE DOMAIN (SRD p. 130) ---

    "Gifted Tracker": {
        "name": "Gifted Tracker",
        "domain": "Sage",
        "level": 1,
        "type": "Ability",
        "recall_cost": 0,
        "description": "When you’re tracking... you can spend any number of Hope and ask the GM that many questions from the following list... When you encounter creatures you’ve tracked in this way, gain a +1 bonus to your Evasion against them.",
        "parsed_effect": {
            "type": "action",
            "cost": { "type": "hope", "value": "X" },
            "actions": [
                {
                    "action_type": "NARRATIVE_EFFECT",
                    "description": "Ask X questions from list (direction, how long ago, what were they doing, how many)."
                },
                {
                    "action_type": "APPLY_PASSIVE_EFFECT",
                    "details": {
                        "action_type": "MODIFY_STAT",
                        "stat": "Evasion",
                        "bonus": 1,
                        "condition": "against tracked creatures"
                    }
                }
            ]
        }
    },
    "Nature's Tongue": {
        "name": "Nature's Tongue",
        "domain": "Sage",
        "level": 1,
        "type": "Ability",
        "recall_cost": 0,
        "description": "...make an Instinct Roll (12). On a success, they’ll give you the information they know... before you make a Spellcast Roll while within a natural environment, you can spend a Hope to gain a +2 bonus to the roll.",
        "parsed_effect": {
            "type": "action",
            "actions": [
                {
                    "action_type": "INSTINCT_ROLL",
                    "difficulty": 12,
                    "details": {
                        "on_success": [
                            {
                                "action_type": "NARRATIVE_EFFECT",
                                "description": "Speak with plants and animals."
                            }
                        ]
                    }
                },
                {
                    "action_type": "CONDITIONAL_EFFECT",
                    "trigger": "BEFORE_SPELLCAST_ROLL",
                    "condition": "In a natural environment",
                    "cost": { "type": "hope", "value": 1 },
                    "details": {
                        "action_type": "MODIFY_ROLL",
                        "bonus": 2
                    }
                }
            ]
        }
    },
    "Vicious Entangle": {
        "name": "Vicious Entangle",
        "domain": "Sage",
        "level": 1,
        "type": "Spell",
        "recall_cost": 1,
        "description": "Make a Spellcast Roll against a target within Far range. On a success, roots... deal 1d8+1 physical damage and temporarily Restraining the target. Additionally on a success, you can spend a Hope to temporarily Restrain another adversary within Very Close range...",
        "parsed_effect": {
            "type": "action",
            "range": "Far",
            "actions": [
                {
                    "action_type": "SPELLCAST_ROLL",
                    "target": "PRIMARY_TARGET",
                    "details": {
                        "on_success": [
                            {
                                "action_type": "DEAL_DAMAGE",
                                "damage_string": "1d8+1 phy",
                                "is_direct": false
                            },
                            {
                                "action_type": "APPLY_CONDITION",
                                "condition": "Restrained",
                                "duration_text": "temporarily"
                            },
                            {
                                "action_type": "CONDITIONAL_EFFECT",
                                "cost": { "type": "hope", "value": 1 },
                                "details": {
                                    "action_type": "APPLY_CONDITION",
                                    "target": "OTHER_TARGET_IN_RANGE",
                                    "range": "Very Close",
                                    "condition": "Restrained",
                                    "duration_text": "temporarily"
                                }
                            }
                        ]
                    }
                }
            ]
        }
    },
    "Conjure Swarm": {
        "name": "Conjure Swarm",
        "domain": "Sage",
        "level": 2,
        "type": "Spell",
        "recall_cost": 1,
        "parsed_effect": {
            "spells": [
                {
                    "name": "Tekaira Armored Beetles",
                    "type": "action",
                    "cost": { "type": "stress", "value": 1 },
                    "actions": [
                        {
                            "action_type": "APPLY_PASSIVE_EFFECT",
                            "target": "SELF",
                            "duration_text": "until next damage taken",
                            "details": {
                                "trigger": "ON_TAKE_DAMAGE",
                                "action_type": "REDUCE_SEVERITY",
                                "value": 1
                            }
                        }
                    ]
                },
                {
                    "name": "Fire Flies",
                    "type": "action",
                    "range": "Close",
                    "cost": { "type": "hope", "value": 1 },
                    "actions": [
                        {
                            "action_type": "SPELLCAST_ROLL",
                            "target": "ALL_IN_RANGE",
                            "details": {
                                "on_success": [
                                    {
                                        "action_type": "DEAL_DAMAGE",
                                        "damage_string": "2d8+3 mag"
                                    }
                                ]
                            }
                        }
                    ]
                }
            ]
        }
    },
    "Natural Familiar": {
        "name": "Natural Familiar",
        "domain": "Sage",
        "level": 2,
        "type": "Spell",
        "recall_cost": 1,
        "description": "Spend a Hope to summon a small nature spirit or forest critter... When you deal damage to an adversary within Melee range of your familiar, you add a d6 to your damage roll.",
        "parsed_effect": {
            "type": "action",
            "cost": { "type": "hope", "value": 1 },
            "actions": [
                {
                    "action_type": "SUMMON_FAMILIAR",
                    "details": "Can be flying for 1 additional Hope."
                },
                {
                    "action_type": "APPLY_PASSIVE_EFFECT",
                    "target": "SELF",
                    "duration_text": "while familiar is active",
                    "details": {
                        "trigger": "ON_DEAL_DAMAGE",
                        "condition": "Target is Melee to familiar",
                        "action_type": "DEAL_DAMAGE",
                        "bonus_die": "1d6"
                    }
                }
            ]
        }
    },

    // --- SPLENDOR DOMAIN (SRD p. 132) ---

    "Bolt Beacon": {
        "name": "Bolt Beacon",
        "domain": "Splendor",
        "level": 1,
        "type": "Spell",
        "recall_cost": 1,
        "description": "Make a Spellcast Roll against a target within Far range. On a success, spend a Hope to send a bolt... dealing d8+2 magic damage using your Proficiency. The target becomes temporarily Vulnerable and glows brightly...",
        "parsed_effect": {
            "type": "action",
            "range": "Far",
            "actions": [
                {
                    "action_type": "SPELLCAST_ROLL",
                    "target": "PRIMARY_TARGET",
                    "details": {
                        "on_success": [
                            {
                                "action_type": "CONDITIONAL_EFFECT",
                                "cost": { "type": "hope", "value": 1 },
                                "details": {
                                    "action_type": "MULTI_ACTION",
                                    "actions": [
                                        {
                                            "action_type": "DEAL_DAMAGE",
                                            "damage_string": "1d8+2 mag",
                                            "use_proficiency": true,
                                            "is_direct": false
                                        },
                                        {
                                            "action_type": "APPLY_CONDITION",
                                            "condition": "Vulnerable",
                                            "duration_text": "temporarily"
                                        },
                                        {
                                            "action_type": "APPLY_CONDITION",
                                            "condition": "Glowing",
                                            "duration_text": "until Vulnerable is cleared"
                                        }
                                    ]
                                }
                            }
                        ]
                    }
                }
            ]
        }
    },
    "Mending Touch": {
        "name": "Mending Touch",
        "domain": "Splendor",
        "level": 1,
        "type": "Spell",
        "recall_cost": 1,
        "description": "...When you can take a few minutes to focus... you can spend 2 Hope to clear a Hit Point or a Stress on them. Once per long rest... you can clear 2 Hit Points or 2 Stress on them instead.",
        "parsed_effect": {
            "type": "action",
            "cost": { "type": "hope", "value": 2 },
            "range": "Melee",
            "details": "Requires narrative focus (a few minutes).",
            "actions": [
                {
                    "action_type": "HEAL_TARGET",
                    "heal_string": "1 HP or 1 Stress",
                    "details": "Once per long rest, can be 2 HP or 2 Stress if roleplaying condition is met."
                }
            ]
        }
    },
    "Reassurance": {
        "name": "Reassurance",
        "domain": "Splendor",
        "level": 1,
        "type": "Ability",
        "recall_cost": 0,
        "description": "Once per rest, after an ally attempts an action roll but before the consequences take place, you can offer assistance or words of support. When you do, your ally can reroll their dice.",
        "parsed_effect": {
            "trigger": "ON_ALLY_ACTION_ROLL",
            "type": "reaction",
            "limit": "Once per rest",
            "details": "Occurs after roll, before consequences.",
            "actions": [
                {
                    "action_type": "REROLL_DICE",
                    "target": "ALLY_TARGET"
                }
            ]
        }
    },
    "Final Words": {
        "name": "Final Words",
        "domain": "Splendor",
        "level": 2,
        "type": "Spell",
        "recall_cost": 1,
        "description": "Make a Spellcast Roll (13). On a success with Hope, the corpse answers up to three questions. On a success with Fear, the corpse answers one question... On a failure... the body turns to dust.",
        "parsed_effect": {
            "type": "action",
            "target": "CORPSE",
            "actions": [
                {
                    "action_type": "SPELLCAST_ROLL",
                    "difficulty": 13,
                    "details": {
                        "on_success_with_hope": [
                            {
                                "action_type": "NARRATIVE_EFFECT",
                                "description": "Corpse answers 3 questions."
                            }
                        ],
                        "on_success_with_fear": [
                            {
                                "action_type": "NARRATIVE_EFFECT",
                                "description": "Corpse answers 1 question."
                            }
                        ],
                        "on_fail": [
                            {
                                "action_type": "NARRATIVE_EFFECT",
                                "description": "Corpse turns to dust."
                            }
                        ]
                    }
                }
            ]
        }
    },
    "Healing Hands": {
        "name": "Healing Hands",
        "domain": "Splendor",
        "level": 2,
        "type": "Spell",
        "recall_cost": 1,
        "description": "Make a Spellcast Roll (13) and target a creature other than yourself within Melee range. On a success, mark a Stress to clear 2 Hit Points or 2 Stress on the target. On a failure, mark a Stress to clear a Hit Point or a Stress... You can’t heal the same target again until your next long rest.",
        "parsed_effect": {
            "type": "action",
            "range": "Melee",
            "limit": "You can't heal the same target again until your next long rest.",
            "actions": [
                {
                    "action_type": "SPELLCAST_ROLL",
                    "target": "ALLY_TARGET",
                    "difficulty": 13,
                    "details": {
                        "on_success": [
                            {
                                "action_type": "HEAL_TARGET",
                                "cost": { "type": "stress", "value": 1 },
                                "heal_string": "2 HP or 2 Stress"
                            }
                        ],
                        "on_fail": [
                            {
                                "action_type": "HEAL_TARGET",
                                "cost": { "type": "stress", "value": 1 },
                                "heal_string": "1 HP or 1 Stress"
                            }
                        ]
                    }
                }
            ]
        }
    },

    // --- VALOR DOMAIN (SRD p. 134) ---

    "Bare Bones": {
        "name": "Bare Bones",
        "domain": "Valor",
        "level": 1,
        "type": "Ability",
        "recall_cost": 0,
        "description": "When you choose not to equip armor, you have a base Armor Score of 3 + your Strength and use the following as your base damage thresholds...",
        "parsed_effect": {
            "type": "passive",
            "actions": [
                {
                    "action_type": "MODIFY_STAT",
                    "condition": "Not wearing armor",
                    "details": {
                        "stat": "Armor Score",
                        "new_value_string": "3 + Strength"
                    }
                },
                {
                    "action_type": "MODIFY_STAT",
                    "condition": "Not wearing armor",
                    "details": {
                        "stat": "Thresholds",
                        "new_value_string": "Tier-based (9/19, 11/24, 13/31, 15/38)"
                    }
                }
            ]
        }
    },
    "Forceful Push": {
        "name": "Forceful Push",
        "domain": "Valor",
        "level": 1,
        "type": "Ability",
        "recall_cost": 0,
        "description": "Make an attack with your primary weapon against a target within Melee range. On a success, you deal damage and knock them back to Close range. On a success with Hope, add a d6 to your damage roll. Additionally, you can spend a Hope to make them temporarily Vulnerable.",
        "parsed_effect": {
            "type": "action",
            "range": "Melee",
            "actions": [
                {
                    "action_type": "WEAPON_ATTACK",
                    "target": "PRIMARY_TARGET",
                    "details": {
                        "on_success": [
                            {
                                "action_type": "KNOCKBACK",
                                "range": "Close"
                            }
                        ],
                        "on_success_with_hope": [
                            {
                                "action_type": "DEAL_DAMAGE",
                                "bonus_die": "1d6"
                            }
                        ],
                        "on_any_success": [
                             {
                                "action_type": "CONDITIONAL_EFFECT",
                                "cost": { "type": "hope", "value": 1 },
                                "details": {
                                    "action_type": "APPLY_CONDITION",
                                    "condition": "Vulnerable",
                                    "duration_text": "temporarily"
                                }
                            }
                        ]
                    }
                }
            ]
        }
    },
    "I Am Your Shield": {
        "name": "I Am Your Shield",
        "domain": "Valor",
        "level": 1,
        "type": "Ability",
        "recall_cost": 1,
        "description": "When an ally within Very Close range would take damage, you can mark a Stress to stand in the way and make yourself the target of the attack instead. When you take damage from this attack, you can mark any number of Armor Slots.",
        "parsed_effect": {
            "trigger": "ON_ALLY_TAKE_DAMAGE",
            "type": "reaction",
            "cost": { "type": "stress", "value": 1 },
            "range": "Very Close",
            "actions": [
                {
                    "action_type": "INTERCEPT_DAMAGE",
                    "details": "Can mark any number of Armor Slots against this damage."
                }
            ]
        }
    },
    "Body Basher": {
        "name": "Body Basher",
        "domain": "Valor",
        "level": 2,
        "type": "Ability",
        "recall_cost": 1,
        "description": "On a successful attack using a weapon with a Melee range, gain a bonus to your damage roll equal to your Strength.",
        "parsed_effect": {
            "trigger": "ON_SUCCESSFUL_ATTACK",
            "condition": "Weapon is Melee range",
            "type": "passive",
            "actions": [
                {
                    "action_type": "DEAL_DAMAGE",
                    "bonus_string": "Strength"
                }
            ]
        }
    },
    "Bold Presence": {
        "name": "Bold Presence",
        "domain": "Valor",
        "level": 2,
        "type": "Ability",
        "recall_cost": 0,
        "description": "When you make a Presence Roll, you can spend a Hope to add your Strength to the roll. Additionally, once per rest when you would gain a condition, you can... avoid gaining the condition.",
        "parsed_effect": {
            "type": "action_and_passive",
            "actions": [
                {
                    "action_type": "CONDITIONAL_EFFECT",
                    "trigger": "BEFORE_PRESENCE_ROLL",
                    "cost": { "type": "hope", "value": 1 },
                    "details": {
                        "action_type": "MODIFY_ROLL",
                        "bonus_string": "Strength"
                    }
                }
            ],
            "passives": [
                {
                    "action_type": "AVOID_CONDITION",
                    "limit": "Once per rest",
                    "details": "Narrative trigger to describe bold presence."
                }
            ]
        }
    }
}