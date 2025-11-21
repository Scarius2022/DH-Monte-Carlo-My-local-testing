/* * Daggerheart Class & Subclass Feature Library
 * Single Source of Truth for Class Mechanics
 */
/* * --- CLASS FEATURES LIBRARY PARSED EFFECT REFERENCE ---
 * This library defines the mechanics for Classes, Subclasses, and Hope Features.
 *
 * SCHEMA:
 * "ClassName": {
 * name: "String",
 * description: "String",
 * hope_feature: { ...FeatureObject... },
 * features: [ ...CoreClassFeatures... ],
 * subclasses: {
 * "SubclassName": [ ...SubclassFeatures... ]
 * }
 * }
 *
 * FEATURE OBJECT SCHEMA:
 * {
 * name: "String",
 * type: "ACTION" | "REACTION" | "PASSIVE" | "ACTION_AND_PASSIVE" | "ACTION_OPTION",
 * description: "String",
 * cost: { type: "hope"|"stress"|"armor_slot", value: N },
 * limit: "ONCE_PER_REST" | "ONCE_PER_SESSION",
 * range: "Melee" | "Close" | "Far" | "Self",
 * trigger: "ON_TAKE_DAMAGE" | "ON_SUCCESSFUL_ATTACK",
 * resource_mechanic: { // For tracking class dice (Rally, Prayer, Slayer)
 * type: "die" | "pool",
 * id: "string_id",
 * die_size: { 1: "d6", 5: "d8" } | "d4",
 * max_tokens: "PROFICIENCY" | "SPELLCAST_TRAIT",
 * trigger_increment: "ON_DEAL_HP_DAMAGE",
 * reset_trigger: "SCENE_END" | "LONG_REST"
 * },
 * parsed_effect: {
 * actions: [ { action_type: "TYPE", ...details } ],
 * passives: [ { action_type: "TYPE", ...details } ]
 * }
 * }
 *
 * AVAILABLE ACTION TYPES:
 * 1. STATE & CONDITIONS
 * { action_type: "APPLY_CONDITION", condition: "Unstoppable"|"Focus", duration: "SCENE" }
 * { action_type: "APPLY_BUFF" | "APPLY_DEBUFF", buff: "ATTACK_BONUS", value: 1 }
 * { action_type: "MODIFY_STAT", stat: "Thresholds"|"Evasion", value: 1 }
 * { action_type: "IMMUNITY", values: ["Restrained"] }
 *
 * 2. DAMAGE & COMBAT
 * { action_type: "WEAPON_ATTACK" | "SPELLCAST_ROLL" }
 * { action_type: "DEAL_DAMAGE", damage_string: "1d10", is_direct: true }
 * { action_type: "REDUCE_SEVERITY", value: 1 }
 * { action_type: "INTERCEPT_DAMAGE", target_self: true }
 * { action_type: "ADD_DAMAGE_DIE", value: "1d8" }
 * { action_type: "ADD_TARGET", value: 2 }
 * { action_type: "FORCE_REROLL", target: "ADVERSARY" }
 *
 * 3. RESOURCE MANAGEMENT
 * { action_type: "HEAL_TARGET" | "HEAL_STRESS", value: 1 }
 * { action_type: "GAIN_HOPE", value: 1 }
 * { action_type: "GRANT_RESOURCE_DIE", resource_id: "rally_die" }
 * { action_type: "MODIFY_MECHANIC", mechanic: "ADD_RESOURCE_DIE_TO_DAMAGE" }
 *
 * 4. METAGAME / RULES
 * { action_type: "MODIFY_LIMIT", feature: "Name", value: 2 }
 * { action_type: "MODIFY_COST", feature: "Name", value: "stress" }
 * { action_type: "MODIFY_VALUE", feature: "Name", target: "die", value: "d10" }
 * { action_type: "GRANT_ABILITY", ability: "FLIGHT" }
 * { action_type: "CHOICE", options: [ ... ] }
 *
 * 5. COMPANIONS (Ranger)
 * { action_type: "SUMMON_COMPANION" | "GRANT_COMPANION", stats: { ... } }
 * { action_type: "COMPANION_REVIVE_CHECK" }
 */

/* --- CLASS FEATURES LIBRARY ---
 * Complete Daggerheart v1.5 Data
 * Includes Spellcast Traits for Hydration
 */

const CLASS_FEATURES = {
    "Guardian": {
        name: "Guardian",
        spellcast_trait: "strength", // Default for class if subclass doesn't override (Guardian doesn't typically cast, but uses Strength for effects)
        description: "Defenders of their cohort, known for unshakeable fortitude.",
        hope_feature: {
            name: "Frontline Tank",
            type: "ACTION",
            description: "Spend 3 Hope to clear 2 Armor Slots.",
            cost: { type: "hope", value: 3 },
            range: "Self",
            parsed_effect: {
                actions: [{ action_type: "HEAL_TARGET", target: "SELF", resource: "armor_slots", value: 2 }]
            }
        },
        features: [
            {
                name: "Unstoppable",
                type: "ACTION_AND_PASSIVE",
                description: "Become Unstoppable. Reduce phys dmg by 1 threshold. Add die to dmg. Immunity to Restrained/Vulnerable.",
                limit: "ONCE_PER_LONG_REST",
                cost: { type: "none" },
                range: "Self",
                resource_mechanic: { type: "die", id: "unstoppable_die", start_value: 1, die_size: { 1: "d4", 5: "d6" }, trigger_increment: "ON_DEAL_HP_DAMAGE", reset_trigger: "SCENE_END_OR_MAX_VALUE" },
                parsed_effect: {
                    actions: [{ action_type: "APPLY_CONDITION", condition: "Unstoppable", target: "SELF", duration: "SCENE_OR_DIE_MAX" }],
                    passives: [
                        { action_type: "REDUCE_SEVERITY", value: 1, condition: "Unstoppable", trigger_criteria: { damage_type: "physical" } },
                        { action_type: "MODIFY_MECHANIC", mechanic: "ADD_RESOURCE_DIE_TO_DAMAGE", resource_id: "unstoppable_die", condition: "Unstoppable" },
                        { action_type: "IMMUNITY", values: ["Restrained", "Vulnerable"], condition: "Unstoppable" }
                    ]
                }
            }
        ],
        subclasses: {
            "Stalwart": [
                { name: "Unwavering", type: "PASSIVE", description: "+1 Damage Thresholds.", parsed_effect: { actions: [{ action_type: "MODIFY_STAT", details: { stat: "Thresholds", value: 1 } }] } },
                { name: "Iron Will", type: "REACTION", description: "Mark extra Armor Slot to reduce physical severity.", trigger: "ON_TAKE_DAMAGE", trigger_criteria: { damage_type: "physical" }, cost: { type: "armor_slot", value: 1 }, parsed_effect: { actions: [{ action_type: "REDUCE_SEVERITY", value: 1 }] } },
                { name: "Unrelenting", type: "PASSIVE", description: "+2 Damage Thresholds.", parsed_effect: { actions: [{ action_type: "MODIFY_STAT", details: { stat: "Thresholds", value: 2 } }] } },
                { name: "Partners-in-Arms", type: "REACTION", description: "Mark Armor Slot to reduce ally severity.", trigger: "ON_ALLY_TAKE_DAMAGE", range: "Very Close", cost: { type: "armor_slot", value: 1 }, parsed_effect: { actions: [{ action_type: "REDUCE_SEVERITY", target: "ALLY", value: 1 }] } },
                { name: "Undaunted", type: "PASSIVE", description: "+3 Damage Thresholds.", parsed_effect: { actions: [{ action_type: "MODIFY_STAT", details: { stat: "Thresholds", value: 3 } }] } },
                { name: "Loyal Protector", type: "REACTION", description: "Intercept damage for low HP ally.", trigger: "ON_ALLY_TAKE_DAMAGE", range: "Close", trigger_criteria: { ally_hp_max: 2 }, cost: { type: "stress", value: 1 }, parsed_effect: { actions: [{ action_type: "MOVE", target: "ALLY" }, { action_type: "INTERCEPT_DAMAGE", target_self: true }] } }
            ],
            "Vengeance": [
                { name: "At Ease", type: "PASSIVE", description: "+1 Max Stress.", parsed_effect: { actions: [{ action_type: "MODIFY_STAT", details: { stat: "max_stress", value: 1 } }] } },
                { name: "Revenge", type: "REACTION", description: "Mark 2 Stress to deal 1 HP to melee attacker.", trigger: "ON_TAKE_DAMAGE", range: "Melee", cost: { type: "stress", value: 2 }, parsed_effect: { actions: [{ action_type: "DEAL_DAMAGE", damage_string: "1 HP", is_direct: true }] } },
                { name: "Act of Reprisal", type: "REACTION", description: "Ally hit -> +1 Proficiency vs attacker.", trigger: "ON_ALLY_TAKE_DAMAGE", range: "Melee", parsed_effect: { actions: [{ action_type: "APPLY_BUFF", buff: "PROFICIENCY_BONUS", value: 1, target: "SELF" }] } },
                { name: "Nemesis", type: "ACTION", description: "Spend 2 Hope to Prioritize adversary.", cost: { type: "hope", value: 2 }, parsed_effect: { actions: [{ action_type: "APPLY_CONDITION", condition: "Prioritized", target: "TARGET" }] } }
            ]
        }
    },
    "Warrior": {
        name: "Warrior",
        spellcast_trait: "agility", // Defaulting to Agility/Strength depending on build, needed for fallback
        description: "Masters of weapons and violence.",
        hope_feature: {
            name: "No Mercy", type: "ACTION", description: "Spend 3 Hope for +1 Attack until rest.", cost: { type: "hope", value: 3 },
            parsed_effect: { actions: [{ action_type: "APPLY_BUFF", buff: "ATTACK_BONUS", value: 1, duration: "UNTIL_REST" }] }
        },
        features: [
            {
                name: "Attack of Opportunity", type: "REACTION", description: "Adversary leaves melee -> Stop/Dmg/Move.", trigger: "ON_ADVERSARY_MOVE_AWAY", range: "Melee",
                parsed_effect: { actions: [{ action_type: "CHOICE", options: [{ action_type: "PREVENT_MOVEMENT" }, { action_type: "WEAPON_ATTACK" }, { action_type: "MOVE_WITH_TARGET" }] }] }
            },
            {
                name: "Combat Training", type: "PASSIVE", description: "Ignore burden. +Level physical damage.",
                parsed_effect: { passives: [{ action_type: "MODIFY_MECHANIC", mechanic: "IGNORE_BURDEN" }, { action_type: "MODIFY_STAT", condition: "physical damage", details: { stat: "damage_flat_bonus", value_key: "level" } }] }
            }
        ],
        subclasses: {
            "Call of the Brave": [
                { name: "Courage", type: "PASSIVE_REACTION", description: "Fail with Fear -> Gain Hope.", trigger: "ON_FAIL_WITH_FEAR", parsed_effect: { actions: [{ action_type: "GAIN_HOPE", value: 1 }] } },
                { name: "Battle Ritual", type: "ACTION", description: "Once/rest, Clear 2 Stress, Gain 2 Hope.", limit: "ONCE_PER_LONG_REST", parsed_effect: { actions: [{ action_type: "HEAL_STRESS", value: 2, target: "SELF" }, { action_type: "GAIN_HOPE", value: 2 }] } },
                { name: "Rise to the Challenge", type: "PASSIVE", description: "<=2 HP -> d20 Hope Die.", parsed_effect: { passives: [{ action_type: "MODIFY_MECHANIC", mechanic: "HOPE_DIE_SIZE", value: "d20", condition: "hp_unmarked <= 2" }] } },
                { name: "Camaraderie", type: "PASSIVE", description: "Tag Team +1/session. Allies pay 2 Hope.", parsed_effect: { passives: [{ action_type: "MODIFY_LIMIT", feature: "Tag Team", value: 1 }, { action_type: "MODIFY_COST", feature: "Tag Team", target: "ALLY", value: 2 }] } }
            ],
            "Call of the Slayer": [
                { name: "Slayer", type: "PASSIVE_REACTION", description: "Store Slayer Dice (d6).", resource_mechanic: { type: "die", id: "slayer_die", die_size: "d6", max_tokens: "PROFICIENCY", trigger_gain: "ON_ROLL_WITH_HOPE_OPTIONAL" }, parsed_effect: { actions: [{ action_type: "MODIFY_ROLL", mechanic: "ADD_RESOURCE_DIE", resource_id: "slayer_die" }] } },
                { name: "Weapon Specialist", type: "ACTION_OPTION", description: "Spend 1 Hope to add Secondary Dmg Die.", trigger: "ON_SUCCESSFUL_ATTACK", cost: { type: "hope", value: 1 }, parsed_effect: { actions: [{ action_type: "ADD_SECONDARY_DAMAGE_DIE" }] } },
                { name: "Martial Preparation", type: "DOWNTIME_ACTION", description: "Grant Slayer Die to allies.", parsed_effect: { actions: [{ action_type: "GRANT_RESOURCE_DIE", resource_id: "slayer_die", target: "ALL_ALLIES" }] } }
            ]
        }
    },
    "Seraph": {
        name: "Seraph",
        spellcast_trait: "strength",
        description: "Divine fighters and healers.",
        hope_feature: { name: "Life Support", type: "ACTION", cost: { type: "hope", value: 3 }, range: "Close", parsed_effect: { actions: [{ action_type: "HEAL_TARGET", target: "ALLY", heal_string: "1 HP" }] } },
        features: [
            {
                name: "Prayer Dice", type: "PASSIVE", description: "Roll d4s equal to Spellcast trait.",
                resource_mechanic: { type: "pool", id: "prayer_dice", die_size: "d4", max_tokens: "SPELLCAST_TRAIT", reset_trigger: "SESSION_START" },
                parsed_effect: { actions: [{ action_type: "ACTION_OPTION", cost: { type: "resource", id: "prayer_dice", value: 1 }, effect: "VARIOUS" }] }
            }
        ],
        subclasses: {
            "Divine Wielder": [
                { name: "Spirit Weapon", type: "PASSIVE_ACTION", description: "Melee/Very Close range becomes Close.", parsed_effect: { passives: [{ action_type: "MODIFY_STAT", condition: "range check", details: { stat: "range", value: "Close" } }] } },
                { name: "Sparing Touch", type: "ACTION", description: "Heal 2 HP/Stress once/rest.", limit: "ONCE_PER_LONG_REST", range: "Melee", parsed_effect: { actions: [{ action_type: "HEAL_TARGET", heal_string: "2 HP or 2 Stress" }] } },
                { name: "Devout", type: "PASSIVE", description: "Prayer Dice Advantage.", parsed_effect: { passives: [{ action_type: "MODIFY_MECHANIC", mechanic: "PRAYER_DICE_ADVANTAGE" }] } },
                { name: "Sacred Resonance", type: "PASSIVE", description: "Double matching dice dmg.", parsed_effect: { passives: [{ action_type: "MODIFY_MECHANIC", mechanic: "MATCHING_DICE_CRIT_DOUBLE" }] } }
            ],
            "Winged Sentinel": [
                { name: "Wings of Light", type: "PASSIVE_ACTION", description: "Flight. Spend Hope for +1d8 dmg.", parsed_effect: { passives: [{ action_type: "GRANT_ABILITY", ability: "FLIGHT" }], actions: [{ action_type: "ACTION_OPTION", trigger: "ON_SUCCESSFUL_ATTACK", cost: { type: "hope", value: 1 }, effect: "ADD_DAMAGE_DIE", value: "1d8" }] } },
                { name: "Ethereal Visage", type: "PASSIVE", description: "Advantage Presence while flying.", parsed_effect: { passives: [{ action_type: "GAIN_ADVANTAGE", condition: "Presence Roll while flying" }] } },
                { name: "Ascendant", type: "PASSIVE", description: "+4 Severe Threshold.", parsed_effect: { passives: [{ action_type: "MODIFY_STAT", details: { stat: "thresholds.severe", value: 4 } }] } },
                { name: "Power of the Gods", type: "PASSIVE", description: "Wings bonus becomes 1d12.", parsed_effect: { passives: [{ action_type: "MODIFY_VALUE", feature: "Wings of Light", target: "damage_die", value: "1d12" }] } }
            ]
        }
    },
    "Rogue": {
        name: "Rogue",
        spellcast_trait: "finesse",
        description: "Scoundrels and masters of stealth.",
        hope_feature: { name: "Rogue's Dodge", type: "ACTION", cost: { type: "hope", value: 3 }, parsed_effect: { actions: [{ action_type: "APPLY_BUFF", buff: "EVASION_BONUS", value: 2, duration: "UNTIL_HIT_OR_REST" }] } },
        features: [
            { name: "Cloaked", type: "PASSIVE", description: "Replaces Hidden.", parsed_effect: { passives: [{ action_type: "MODIFY_MECHANIC", mechanic: "REPLACE_CONDITION", from: "Hidden", to: "Cloaked" }] } },
            { name: "Sneak Attack", type: "PASSIVE", description: "+Tier d6 dmg.", parsed_effect: { passives: [{ action_type: "MODIFY_MECHANIC", mechanic: "ADD_DAMAGE_DIE", die: "d6", count: "TIER", condition: "Cloaked OR ally in Melee" }] } }
        ],
        subclasses: {
            "Nightwalker": [
                { name: "Shadow Stepper", type: "ACTION", cost: { type: "stress", value: 1 }, range: "Far", parsed_effect: { actions: [{ action_type: "TELEPORT", range: "Far" }, { action_type: "APPLY_CONDITION", condition: "Cloaked", target: "SELF" }] } },
                { name: "Dark Cloud", type: "ACTION", parsed_effect: { actions: [{ action_type: "SPELLCAST_ROLL", difficulty: 15, details: { on_success: [{ action_type: "CREATE_ZONE", name: "Dark Cloud" }] } }] } },
                { name: "Adrenaline", type: "PASSIVE", parsed_effect: { passives: [{ action_type: "MODIFY_STAT", condition: "Vulnerable", details: { stat: "damage_flat_bonus", value_key: "level" } }] } },
                { name: "Fleeting Shadow", type: "PASSIVE", parsed_effect: { passives: [{ action_type: "MODIFY_STAT", details: { stat: "Evasion", value: 1 } }, { action_type: "MODIFY_VALUE", feature: "Shadow Stepper", target: "range", value: "Very Far" }] } },
                { name: "Vanishing Act", type: "ACTION", cost: { type: "stress", value: 1 }, parsed_effect: { actions: [{ action_type: "APPLY_CONDITION", condition: "Cloaked", target: "SELF" }, { action_type: "REMOVE_CONDITION", condition: "Restrained", target: "SELF" }] } }
            ],
            "Syndicate": [
                { name: "Well-Connected", type: "PASSIVE", parsed_effect: { actions: [{ action_type: "NARRATIVE_EFFECT", description: "Knows local contact." }] } },
                { name: "Contacts Everywhere", type: "ACTION", limit: "ONCE_PER_SESSION", parsed_effect: { actions: [{ action_type: "CHOICE", options: [{ action_type: "GAIN_RESOURCE" }, { action_type: "MODIFY_ROLL", value: 3 }, { action_type: "ADD_DAMAGE_DIE", value: "2d8" }] }] } },
                { name: "Reliable Backup", type: "PASSIVE", parsed_effect: { passives: [{ action_type: "MODIFY_LIMIT", feature: "Contacts Everywhere", value: 3 }] } }
            ]
        }
    },
    "Wizard": {
        name: "Wizard",
        spellcast_trait: "knowledge",
        description: "Masters of arcane power.",
        hope_feature: { name: "Not This Time", type: "REACTION", cost: { type: "hope", value: 3 }, range: "Far", parsed_effect: { actions: [{ action_type: "FORCE_REROLL", target: "ADVERSARY" }] } },
        features: [
            { name: "Prestidigitation", type: "ACTION", parsed_effect: { actions: [{ action_type: "NARRATIVE_EFFECT", description: "Minor magic." }] } },
            { name: "Strange Patterns", type: "PASSIVE", parsed_effect: { passives: [{ action_type: "MODIFY_MECHANIC", mechanic: "TRIGGER_ON_ROLL_VALUE", value: 12 }] } }
        ],
        subclasses: {
            "School of Knowledge": [
                { name: "Prepared", type: "PASSIVE", parsed_effect: { passives: [{ action_type: "MODIFY_MECHANIC", mechanic: "EXTRA_DOMAIN_CARD", value: 1 }] } },
                { name: "Adept", type: "PASSIVE", parsed_effect: { passives: [{ action_type: "MODIFY_COST", feature: "Utilize Experience", cost: "stress" }, { action_type: "MODIFY_VALUE", feature: "Utilize Experience", value: "double" }] } },
                { name: "Accomplished", type: "PASSIVE", parsed_effect: { passives: [{ action_type: "MODIFY_MECHANIC", mechanic: "EXTRA_DOMAIN_CARD", value: 1 }] } },
                { name: "Perfect Recall", type: "PASSIVE", parsed_effect: { passives: [{ action_type: "MODIFY_MECHANIC", mechanic: "REDUCE_RECALL_COST", value: 1 }] } },
                { name: "Brilliant", type: "PASSIVE", parsed_effect: { passives: [{ action_type: "MODIFY_MECHANIC", mechanic: "EXTRA_DOMAIN_CARD", value: 1 }] } },
                { name: "Honed Expertise", type: "PASSIVE", parsed_effect: { passives: [{ action_type: "MODIFY_MECHANIC", mechanic: "EXPERIENCE_FREE_CHANCE", chance: 0.33 }] } }
            ],
            "School of War": [
                { name: "Battlemage", type: "PASSIVE", parsed_effect: { passives: [{ action_type: "MODIFY_STAT", details: { stat: "max_hp", value: 1 } }] } },
                { name: "Face Your Fear", type: "PASSIVE", parsed_effect: { passives: [{ action_type: "ADD_DAMAGE_DIE", die: "1d10", type: "magic", condition: "SUCCESS_WITH_FEAR" }] } },
                { name: "Conjure Shield", type: "PASSIVE", parsed_effect: { passives: [{ action_type: "MODIFY_STAT", details: { stat: "Evasion", value_key: "proficiency" }, condition: "current_hope >= 2" }] } },
                { name: "Fueled by Fear", type: "PASSIVE", parsed_effect: { passives: [{ action_type: "MODIFY_VALUE", feature: "Face Your Fear", target: "die", value: "2d10" }] } },
                { name: "Thrive in Chaos", type: "ACTION_OPTION", cost: { type: "stress", value: 1 }, parsed_effect: { actions: [{ action_type: "INCREASE_SEVERITY", value: 1 }] } },
                { name: "Have No Fear", type: "PASSIVE", parsed_effect: { passives: [{ action_type: "MODIFY_VALUE", feature: "Face Your Fear", target: "die", value: "3d10" }] } }
            ]
        }
    },
    "Bard": {
        name: "Bard",
        spellcast_trait: "presence",
        description: "Masters of captivation.",
        hope_feature: { name: "Make a Scene", type: "ACTION", cost: { type: "hope", value: 3 }, range: "Close", parsed_effect: { actions: [{ action_type: "APPLY_DEBUFF", debuff: "DIFFICULTY_PENALTY", value: -2 }] } },
        features: [
            {
                name: "Rally", type: "ACTION", limit: "ONCE_PER_SESSION",
                resource_mechanic: { type: "die", id: "rally_die", die_size: { 1: "d6", 5: "d8" }, reset_trigger: "SESSION_END" },
                parsed_effect: { actions: [{ action_type: "GRANT_RESOURCE_DIE", resource_id: "rally_die", target: "ALL_ALLIES_AND_SELF" }] }
            }
        ],
        subclasses: {
            "Troubadour": [
                { name: "Gifted Performer", type: "ACTION", parsed_effect: { actions: [{ action_type: "CHOICE", options: [{ name: "Relaxing Song" }, { name: "Epic Song" }, { name: "Heartbreaking Song" }] }] } },
                { name: "Maestro", type: "PASSIVE_REACTION", trigger: "ON_GIVE_RALLY_DIE", parsed_effect: { actions: [{ action_type: "CHOICE", target: "ALLY", options: [{ action_type: "GAIN_HOPE" }, { action_type: "HEAL_STRESS" }] }] } },
                { name: "Virtuoso", type: "PASSIVE", parsed_effect: { passives: [{ action_type: "MODIFY_LIMIT", feature: "Gifted Performer", value: 2 }] } }
            ],
            "Wordsmith": [
                { name: "Rousing Speech", type: "ACTION", limit: "ONCE_PER_LONG_REST", parsed_effect: { actions: [{ action_type: "HEAL_STRESS", value: 2, target: "ALL_ALLIES_IN_RANGE", range: "Far" }] } },
                { name: "Heart of a Poet", type: "REACTION", cost: { type: "hope", value: 1 }, parsed_effect: { actions: [{ action_type: "MODIFY_ROLL", value: "1d4" }] } },
                { name: "Eloquent", type: "ACTION", limit: "ONCE_PER_SESSION", parsed_effect: { actions: [{ action_type: "CHOICE", target: "ALLY", options: [{ action_type: "NARRATIVE_EFFECT" }, { action_type: "MODIFY_MECHANIC" }, { action_type: "GRANT_ABILITY" }] }] } },
                { name: "Epic Poetry", type: "PASSIVE", parsed_effect: { passives: [{ action_type: "MODIFY_VALUE", feature: "Rally", target: "die_size", value: "d10" }, { action_type: "MODIFY_MECHANIC", mechanic: "HELP_DIE_SIZE", value: "d10" }] } }
            ]
        }
    },
    "Druid": {
        name: "Druid",
        spellcast_trait: "instinct",
        description: "Guardians of the wilderness.",
        hope_feature: { name: "Evolution", type: "ACTION", cost: { type: "hope", value: 3 }, parsed_effect: { actions: [{ action_type: "APPLY_CONDITION", condition: "Beastform", target: "SELF" }, { action_type: "APPLY_BUFF", buff: "TRAIT_BONUS", value: 1 }] } },
        features: [
            { name: "Beastform", type: "ACTION", cost: { type: "stress", value: 1 }, parsed_effect: { actions: [{ action_type: "APPLY_CONDITION", condition: "Beastform" }] } },
            { name: "Wildtouch", type: "ACTION", parsed_effect: { actions: [{ action_type: "NARRATIVE_EFFECT", description: "Minor nature magic." }] } }
        ],
        subclasses: {
            "Warden of the Elements": [
                { name: "Elemental Incarnation", type: "ACTION", cost: { type: "stress", value: 1 }, parsed_effect: { actions: [{ action_type: "CHOICE", options: [{ name: "Channel Fire" }, { name: "Channel Earth" }, { name: "Channel Water" }, { name: "Channel Air" }] }] } },
                { name: "Elemental Aura", type: "ACTION", limit: "ONCE_PER_REST", condition: "Channeling", parsed_effect: { actions: [{ action_type: "ACTIVATE_AURA" }] } },
                { name: "Elemental Dominion", type: "PASSIVE", parsed_effect: { passives: [{ action_type: "MODIFY_MECHANIC", mechanic: "ENHANCE_CHANNELING" }] } }
            ],
            "Warden of Renewal": [
                { name: "Clarity of Nature", type: "ACTION", limit: "ONCE_PER_LONG_REST", parsed_effect: { actions: [{ action_type: "HEAL_STRESS", value_key: "traits.instinct" }] } },
                { name: "Regeneration", type: "ACTION", cost: { type: "hope", value: 3 }, range: "Melee", parsed_effect: { actions: [{ action_type: "HEAL_TARGET", heal_string: "1d4 HP" }] } },
                { name: "Regenerative Reach", type: "PASSIVE", parsed_effect: { passives: [{ action_type: "MODIFY_VALUE", feature: "Regeneration", target: "range", value: "Very Close" }] } },
                { name: "Warden's Protection", type: "ACTION", limit: "ONCE_PER_LONG_REST", cost: { type: "hope", value: 2 }, parsed_effect: { actions: [{ action_type: "HEAL_TARGET", target: "1d4 ALLIES", heal_string: "2 HP" }] } },
                { name: "Defender", type: "REACTION", condition: "Beastform", cost: { type: "stress", value: 1 }, parsed_effect: { actions: [{ action_type: "REDUCE_SEVERITY", target: "ALLY", value: 1 }] } }
            ]
        }
    },
    "Ranger": {
        name: "Ranger",
        spellcast_trait: "agility",
        description: "Skilled hunters.",
        hope_feature: { name: "Hold Them Off", type: "REACTION", cost: { type: "hope", value: 3 }, parsed_effect: { actions: [{ action_type: "ADD_TARGET", value: 2 }] } },
        features: [
            { name: "Ranger's Focus", type: "ACTION_AND_PASSIVE", cost: { type: "hope", value: 1 }, parsed_effect: { actions: [{ action_type: "WEAPON_ATTACK", details: { on_success: [{ action_type: "APPLY_CONDITION", condition: "Focus" }] } }], passives: [{ action_type: "DEAL_STRESS", condition: "Target is Focus" }] } }
        ],
        subclasses: {
            "Beastbound": [
                { name: "Companion", type: "PASSIVE_ACTION", resource_mechanic: { type: "pool", id: "companion_stress", max_tokens: 2 }, parsed_effect: { passives: [{ action_type: "SUMMON_COMPANION" }] } },
                { name: "Expert Training", type: "PASSIVE", parsed_effect: { passives: [{ action_type: "MODIFY_MECHANIC", mechanic: "COMPANION_LEVEL_UP", value: 1 }] } },
                { name: "Battle-Bonded", type: "PASSIVE", parsed_effect: { passives: [{ action_type: "MODIFY_STAT", stat: "Evasion", value: 2 }] } },
                { name: "Advanced Training", type: "PASSIVE", parsed_effect: { passives: [{ action_type: "MODIFY_MECHANIC", mechanic: "COMPANION_LEVEL_UP", value: 2 }] } },
                { name: "Loyal Friend", type: "REACTION", limit: "ONCE_PER_LONG_REST", parsed_effect: { actions: [{ action_type: "INTERCEPT_DAMAGE", source: "COMPANION" }] } }
            ],
            "Wayfinder": [
                { name: "Ruthless Predator", type: "PASSIVE_ACTION", parsed_effect: { actions: [{ name: "Boost Proficiency", cost: { type: "stress", value: 1 }, action_type: "APPLY_BUFF" }], passives: [{ action_type: "DEAL_STRESS", trigger: "ON_DEAL_SEVERE_DAMAGE" }] } },
                { name: "Path Forward", type: "ACTION", parsed_effect: { actions: [{ action_type: "NARRATIVE_EFFECT", description: "Find path." }] } },
                { name: "Elusive Predator", type: "PASSIVE", parsed_effect: { passives: [{ action_type: "MODIFY_STAT", stat: "Evasion", value: 2, condition: "Attacker is Focus" }] } },
                { name: "Apex Predator", type: "ACTION_OPTION", cost: { type: "hope", value: 1 }, parsed_effect: { actions: [{ action_type: "MODIFY_MECHANIC", mechanic: "REMOVE_GM_FEAR_ON_SUCCESS" }] } }
            ]
        }
    }
};