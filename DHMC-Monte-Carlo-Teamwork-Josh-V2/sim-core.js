// --- GLOBAL STATE ---
console.log('Math Check (Expect ~7-19):', rollDamage('1d8+1d4+2', 1));

let playerPool = [];
let adversaryPool = [];
let environmentPool = []; // NEW
let activeParty = [];
let activeAdversaries = [];
let activeEnvironment = null; // NEW: Singular active environment
let survivorPool = []; // NEW: Store players who survive a sim
let SRD_ADVERSARIES = [];
let PREMADE_CHARACTERS = [];
let PLACEHOLDER_ENVIRONMENTS = []; // NEW
let BATCH_LOG = []; // Global log capture
let tokenCache = {}; 
let simHistory = [];

// --- BP MODIFIER STATE ---
const BP_MODIFIER_LIBRARY = [
    { id: 'easier', name: '-1 for easier fight', bpValue: -1 },
    { id: 'two_plus_solos', name: '-2 for 2+ Solo adversaries', bpValue: -2 },
    { id: 'add_d4_damage', name: '-2 to add +1d4 damage', bpValue: -2, type: 'ADD_D4_DAMAGE' },
    { id: 'lower_tier_adv', name: '+1 for lower tier adversaries', bpValue: 1 },
    { id: 'no_heavy_hitters', name: '+1 for no Bruisers/Hordes/Leaders/Solos', bpValue: 1 },
    { id: 'harder', name: '+2 for harder fight', bpValue: 2 }
    ];
    let activeBpModifiers = []; // Modifiers added to the active scene

// --- BATTLEFIELD & RANGE CONFIGS ---
const DAGGERHEART_RANGES = {
    RANGE_MELEE: 1,
    RANGE_VERY_CLOSE: 3,
    RANGE_CLOSE: 6,
    RANGE_FAR: 12,
    RANGE_VERY_FAR: 24 // Added Very Far for rules completeness
};

// --- Map Size Configuration ---
const MAP_CONFIGS = {
    small: { MAX_X: 15, MAX_Y: 15 },
    medium: { MAX_X: 20, MAX_Y: 20 },
    large: { MAX_X: 30, MAX_Y: 30 }
};


// --- PARSING & INSTANTIATION FUNCTIONS ---
function instantiatePlayerAgent(schema) {
    // OPTIMIZATION: If agent is already hydrated (from Builder), just deep clone it.
    if (schema.is_hydrated) {
        return JSON.parse(JSON.stringify(schema));
    }
    // Otherwise, perform full hydration (from JSON save)
    return hydratePlayerAgent(schema);
}

function hydratePlayerAgent(schema) {
    const agent = JSON.parse(JSON.stringify(schema));
    
    agent.id = agent.id || `player-${Date.now()}-${Math.random()}`;
    agent.simId = agent.id;
    agent.name = schema.name || "Unnamed Hero";
    agent.class = agent.class_key;
    agent.position = agent.current_state?.position || { x: 1, y: 1 };
    
    agent.features = [];
    agent.conditions = agent.current_state?.active_conditions || [];
    agent.abilityUsage = {};

    // --- Hydrate Libraries ---
    if (typeof CLASS_FEATURES !== 'undefined' && CLASS_FEATURES[agent.class_key]) {
        const cls = CLASS_FEATURES[agent.class_key];
        
        // ASSIGN SPELLCAST TRAIT (CRITICAL FIX)
        if (cls.spellcast_trait) {
            agent.spellcastTrait = cls.spellcast_trait;
        }

        if (cls.features) agent.features.push(...JSON.parse(JSON.stringify(cls.features)));
        if (cls.hope_feature) {
            const hopeFeat = JSON.parse(JSON.stringify(cls.hope_feature));
            hopeFeat.is_class_hope_feature = true; 
            agent.features.push(hopeFeat);
        }

        if (agent.subclass_key && cls.subclasses?.[agent.subclass_key]) {
            agent.features.push(...JSON.parse(JSON.stringify(cls.subclasses[agent.subclass_key])));
        }
    }

    if (typeof ANCESTRY_LIBRARY !== 'undefined' && ANCESTRY_LIBRARY[agent.ancestry_key]) {
        agent.features.push(...JSON.parse(JSON.stringify(ANCESTRY_LIBRARY[agent.ancestry_key].features)));
    }
    if (typeof COMMUNITY_LIBRARY !== 'undefined' && COMMUNITY_LIBRARY[agent.community_key]) {
        agent.features.push(...JSON.parse(JSON.stringify(COMMUNITY_LIBRARY[agent.community_key].features)));
    }

    // --- Hydrate Domain Cards ---
    if (typeof DOMAIN_CARD_LIBRARY !== 'undefined') {
        agent.domainCards = (agent.active_loadout.domain_card_keys || [])
            .map(key => DOMAIN_CARD_LIBRARY[key])
            .filter(card => card !== undefined);
    } else {
        agent.domainCards = [];
    }

    // --- Derived Stats ---
    let tier = 1;
    if (agent.level >= 8) tier = 4;
    else if (agent.level >= 5) tier = 3;
    else if (agent.level >= 2) tier = 2;
    agent.proficiency = tier;

    // --- Armor & Thresholds ---
    const hasBareBones = agent.domainCards.some(c => c.name === "Bare Bones");
    
    // Check if armor key exists and is valid
    let armorData = null;
    if (typeof ARMOR_LIBRARY !== 'undefined' && agent.active_loadout.armor_key) {
        armorData = ARMOR_LIBRARY[agent.active_loadout.armor_key];
    }
    
    if (hasBareBones) {
        armorData = null;
        const str = agent.traits.strength || 0;
        agent.armor_score = 3 + str;
        const bbThresholds = [{ major: 9, severe: 19 }, { major: 11, severe: 24 }, { major: 13, severe: 31 }, { major: 15, severe: 38 }];
        const tVals = bbThresholds[Math.min(tier - 1, 3)];
        agent.thresholds = { minor: 1, major: tVals.major + agent.level, severe: tVals.severe + agent.level };
    } else {
        if (armorData) {
            agent.thresholds = { minor: 1, major: (armorData.base_thresholds?.major || 0) + agent.level, severe: (armorData.base_thresholds?.severe || 0) + agent.level };
            agent.armor_score = armorData.base_score || 0;
            if (armorData.feature?.effect?.stat === 'evasion') agent.stats_snapshot.evasion += armorData.feature.effect.value;
        } else {
            // Default / Fallback for No Armor
            agent.thresholds = { minor: 1, major: agent.level, severe: agent.level * 2 };
            agent.armor_score = 0;
        }
    }

    // --- Apply Passive Features ---
    const allPassives = [...agent.features];
    agent.domainCards.forEach(card => { if (card.parsed_effect) allPassives.push({ ...card, parsed_effect: card.parsed_effect }); });

    allPassives.forEach(feat => {
        if (feat.parsed_effect && feat.parsed_effect.actions) {
            feat.parsed_effect.actions.forEach(action => {
                if (action.action_type === 'MODIFY_STAT' || action.action_type === 'PASSIVE_BONUS') {
                    let apply = true;
                    if (action.condition === 'Not wearing armor' && armorData) apply = false;
                    if (apply && action.details) {
                        if (action.details.stat === 'Thresholds') { agent.thresholds.major += action.details.value; agent.thresholds.severe += action.details.value; }
                        if (action.details.stat === 'Armor Score') agent.armor_score += action.details.value;
                        if (action.details.stat === 'Evasion') agent.evasion += action.details.value;
                        if (action.details.stat.startsWith('traits.')) {
                            const traitName = action.details.stat.split('.')[1];
                            if (agent.traits[traitName] !== undefined) agent.traits[traitName] += action.details.value;
                        }
                    }
                }
            });
        }
    });

    agent.max_armor_slots = agent.stats_snapshot.armor_slots;

    // --- Weapon Setup ---
    
    // Primary Weapon
    let weaponData = null;
    const primaryKey = agent.active_loadout.primary_weapon_key;
    
    if (primaryKey && typeof WEAPON_LIBRARY !== 'undefined' && WEAPON_LIBRARY[primaryKey]) {
        weaponData = WEAPON_LIBRARY[primaryKey];
    }

    if (weaponData) {
        const baseDie = weaponData.damage_die.replace(/^1d/, ''); 
        const bonus = weaponData.flat_bonus > 0 ? `+${weaponData.flat_bonus}` : '';
        agent.primary_weapon = { ...weaponData, damage: `${agent.proficiency}d${baseDie}${bonus}`, flat_bonus: weaponData.flat_bonus || 0 };
        if (weaponData.feature && weaponData.feature.parsed_effect) agent.features.push(weaponData.feature);
    } else {
        agent.primary_weapon = { name: "Unarmed", range: "Melee", damage: `${agent.proficiency}d4+strength`, trait: "strength" };
    }

    // Secondary Weapon
    agent.secondary_weapon = null;
    const secondaryKey = agent.active_loadout.secondary_weapon_key;
    
    if (secondaryKey && typeof WEAPON_LIBRARY !== 'undefined' && WEAPON_LIBRARY[secondaryKey]) {
        const secData = WEAPON_LIBRARY[secondaryKey];
        const baseDie = secData.damage_die.replace(/^1d/, '');
        const bonus = secData.flat_bonus > 0 ? `+${secData.flat_bonus}` : '';
        agent.secondary_weapon = { 
            ...secData, 
            damage: `${agent.proficiency}d${baseDie}${bonus}`, 
            flat_bonus: secData.flat_bonus || 0 
        };
        // Add secondary features if applicable (assuming passives might technically be on the card)
        if (secData.feature && secData.feature.parsed_effect) {
             agent.features.push(secData.feature);
        }
    }

    // Runtime Stats
    agent.current_hp = (agent.current_state?.hp != null) ? agent.current_state.hp : agent.stats_snapshot.max_hp;
    agent.max_hp = agent.stats_snapshot.max_hp;
    agent.current_stress = (agent.current_state?.stress != null) ? agent.current_state.stress : 0;
    agent.max_stress = agent.stats_snapshot.max_stress;
    agent.current_hope = (agent.current_state?.hope != null) ? agent.current_state.hope : 2;
    agent.max_hope = 6;
    agent.current_armor_slots = agent.stats_snapshot.armor_slots - (agent.current_state?.armor_slots_used || 0);
    agent.evasion = agent.stats_snapshot.evasion;
    agent.is_hydrated = true;
    
    console.log('Agent Hydrated:', agent.name, agent.primary_weapon?.name);
    return agent;
}

function instantiateAdversaryAgent(data) {

    // NEW: Check if agent is already an instance
    if (data.type === 'adversary') {
        simLog(` (Re-using adversary agent: ${data.name} with ${data.current_hp} HP)`);

        // Re-randomize position for the new battle
        data.position = {
            x: CURRENT_BATTLEFIELD.MAX_X - Math.floor(Math.random() * 3),
            y: Math.floor(Math.random() * CURRENT_BATTLEFIELD.MAX_Y) + 1
        };
        return data;
    }

    const attackBonus = data.attack.bonus !== undefined
        ? data.attack.bonus
        : parseInt(data.attack.modifier) || 0;

    let agent = {
        ...data,
        id: data.simId,
        type: 'adversary',
        current_hp: data.hp,
        max_hp: data.hp,
        current_stress: 0,
        max_stress: data.stress,
        attack: {
            ...data.attack,
            modifier: attackBonus
        },
        // --- BUG FIX: Create the thresholds object ---
        thresholds: {
            major: data.major,
            severe: data.severe
        },
        // --- END BUG FIX ---
        features: data.features || [], // <--- ADD THIS LINE (Default to empty array)
        conditions: [],
        passives: {},
        position: {
            x: CURRENT_BATTLEFIELD.MAX_X - Math.floor(Math.random() * 3),
            y: Math.floor(Math.random() * CURRENT_BATTLEFIELD.MAX_Y) + 1
        },
        speed: DAGGERHEART_RANGES.RANGE_CLOSE 
    };
    applyPassiveFeatures(agent);
    return agent;
}

function applyPassiveFeatures(agent) {
    if (!agent.features) return;
    for (const feature of agent.features) {
        if (feature.type === 'passive' && feature.parsed_effect) {
            for (const action of feature.parsed_effect.actions) {
                if (action.action_type === 'MODIFY_DAMAGE' && action.target === 'ALL_ATTACKS' && action.details.is_direct) {
                    simLog(` (Passive Applied: ${agent.name} has ${feature.name}. All attacks are DIRECT.)`);
                    agent.passives.allAttacksAreDirect = true;
                }
                if (action.action_type === 'MODIFY_STAT' && action.details.stat === 'resistance') {
                    simLog(` (Passive Applied: ${agent.name} has ${feature.name}.)`);
                    agent.passives.resistance = action.details.value;
                }
                if (action.action_type === 'MODIFY_STAT' && action.details.stat === 'max_spotlights_per_turn') {
                    simLog(` (Passive Applied: ${agent.name} has ${feature.name}. Can be spotlighted ${action.details.value} times.)`);
                    agent.maxSpotlights = action.details.value;
                }
                if (action.action_type === 'MODIFY_ACTION' && action.details.action === 'SPOTLIGHT') {
                    simLog(` (Passive Applied: ${agent.name} has ${feature.name}. Spotlight cost modified.)`);
                    agent.passives.spotlightCost = action.details.cost.value;
                }
                if (action.action_type === 'MODIFY_ATTACK' && action.target === 'STANDARD_ATTACK') {
                    simLog(` (Passive Applied: ${agent.name} has ${feature.name}. Standard attack is modified.)`);
                    agent.passives.attackAllInRange = (action.details.new_target === 'ALL_IN_RANGE');
                }
                if (action.action_type === 'MODIFY_DAMAGE_TAKEN' && action.trigger === 'ON_TAKE_HP_PHY') {
                     simLog(` (Passive Applied: ${agent.name} has ${feature.name}. Takes extra HP from Physical.)`);
                     agent.passives.takeExtraPhysicalHP = action.details.increase_hp_marked;
                }
                if (action.action_type === 'KNOCKBACK' && action.trigger === 'ON_DEAL_HP_STANDARD_ATTACK') {
                    simLog(` (Passive Applied: ${agent.name} has ${feature.name}.)`);
                    agent.passives.knockbackOnHP = {
                        range: action.range
                    };
                }
            }
        }
    }
}

// --- CORE DICE & PARSING UTILITIES ---
function rollD20() { return Math.floor(Math.random() * 20) + 1; }
function rollD12() { return Math.floor(Math.random() * 12) + 1; }

function executeReactionRoll(target, trait, difficulty) {
    const roll = rollD20();
    const traitMod = target.traits[trait.toLowerCase()] || 0;
    const total = roll + traitMod;
    simLog(` ${target.name} makes a ${trait.toUpperCase()} Reaction Roll (Diff ${difficulty})`);
    simLog(` Roll: 1d20(${roll}) + ${trait}(${traitMod}) = ${total}`);
    return total >= difficulty;
}

function executeActionRoll(difficulty, traitModifier, otherModifiers) {
    const hopeRoll = rollD12();
    const fearRoll = rollD12();
    const safeTraitModifier = typeof traitModifier === 'number' ? traitModifier : 0;
    const safeOtherModifiers = typeof otherModifiers === 'number' ? otherModifiers : 0;
    const baseSum = hopeRoll + fearRoll;
    const total = baseSum + safeTraitModifier + safeOtherModifiers;
    let outcome = '';

    if (hopeRoll === fearRoll) { outcome = 'CRITICAL_SUCCESS'; } 
    else if (total >= difficulty) { outcome = (hopeRoll > fearRoll) ? 'SUCCESS_WITH_HOPE' : 'SUCCESS_WITH_FEAR'; } 
    else { outcome = (hopeRoll > fearRoll) ? 'FAILURE_WITH_HOPE' : 'FAILURE_WITH_FEAR'; }
    
    return {
        hopeRoll, fearRoll, total, difficulty, outcome
    };
}

function rollDamage(damageString, proficiency, critBonus = 0) {
    if (typeof damageString !== 'string') return 0;

    let totalDamage = 0;
    const parts = damageString.split('+');

    parts.forEach(part => {
        part = part.trim();
        if (part.includes('d')) {
            // It's a die (e.g., "1d8")
            const dieSplit = part.split('d');
            let numDice = parseInt(dieSplit[0]) || 1;
            const dieType = parseInt(dieSplit[1]) || 4;

            // Apply proficiency scaling to dice count
            const diceToRoll = (proficiency > 1) ? (numDice * proficiency) : numDice;

            for (let i = 0; i < diceToRoll; i++) {
                totalDamage += Math.floor(Math.random() * dieType) + 1;
            }
        } else {
            // It's a flat bonus (e.g., "2")
            const val = parseInt(part);
            if (!isNaN(val)) {
                totalDamage += val;
            }
        }
    });

    totalDamage += critBonus;
    return totalDamage;
}

function parseDiceString(damageString = "1d4") {
    if (typeof damageString !== 'string') {
        simLog(`(ERROR: Invalid damage string: ${damageString})`);
        return { numDice: 0, dieType: 0, modifier: 0, maxDie: 0 };
    }
    damageString = damageString.split(' ')[0]; 
    let numDice = 1, dieType = 4, modifier = 0;
    
    const modSplit = damageString.split('+');
    if (modSplit.length > 1) modifier = parseInt(modSplit[1]) || 0;
    
    const dicePart = modSplit[0];
    const dieSplit = dicePart.split('d');
    
    if (dieSplit[0] === '') { 
        numDice = 1;
        dieType = parseInt(dieSplit[1]) || 4;
    } else if (dieSplit.length > 1) { 
        numDice = parseInt(dieSplit[0]) || 1;
        dieType = parseInt(dieSplit[1]) || 4;
    } else if (!damageString.includes('d')) { 
        numDice = 0; dieType = 0;
        modifier = parseInt(dieSplit[0]) || 0;
    }
    
    return { numDice, dieType, modifier, maxDie: dieType };
}

// --- MOVEMENT & RANGE HELPER FUNCTIONS ---

function isCellOccupied(x, y, gameState, selfId) {
    const allAgents = [...gameState.players, ...gameState.adversaries];
    for (const agent of allAgents) {
        if (agent.id === selfId || agent.current_hp <= 0) {
            continue; 
        }
        if (agent.position.x === x && agent.position.y === y) {
            return true; 
        }
    }
    return false;
}

function getAgentDistance(agentA, agentB) {
    if (!agentA.position || !agentB.position) return 0;
    const dx = Math.abs(agentA.position.x - agentB.position.x);
    const dy = Math.abs(agentA.position.y - agentB.position.y);
    return dx + dy;
}

function isTargetInRange(attacker, target, weaponRangeName) {
    const distance = getAgentDistance(attacker, target);
    const range = (weaponRangeName || 'Melee').trim().toLowerCase();

    switch (range) {
        case 'self':
            return true;
        case 'melee':
            return distance <= CURRENT_BATTLEFIELD.RANGE_MELEE;
        case 'very close':
            return distance <= CURRENT_BATTLEFIELD.RANGE_VERY_CLOSE;
        case 'close':
            return distance <= CURRENT_BATTLEFIELD.RANGE_CLOSE;
        case 'far':
            return distance <= CURRENT_BATTLEFIELD.RANGE_FAR;
        case 'very far':
             return distance <= CURRENT_BATTLEFIELD.RANGE_VERY_FAR;
        default:
            simLog(`(Warning: Unknown range name '${weaponRangeName}')`);
            return false;
    }
}

// --- MOVEMENT & RANGE HELPER FUNCTIONS ---

function isCellOccupied(x, y, gameState, selfId) {
    const allAgents = [...gameState.players, ...gameState.adversaries];
    for (const agent of allAgents) {
        if (agent.id === selfId || agent.current_hp <= 0) {
            continue; 
        }
        if (agent.position.x === x && agent.position.y === y) {
            return true; 
        }
    }
    return false;
}

function getAgentDistance(agentA, agentB) {
    if (!agentA.position || !agentB.position) return 0;
    const dx = Math.abs(agentA.position.x - agentB.position.x);
    const dy = Math.abs(agentA.position.y - agentB.position.y);
    return dx + dy;
}

function isTargetInRange(attacker, target, weaponRangeName) {
    const distance = getAgentDistance(attacker, target);
    const range = (weaponRangeName || 'Melee').trim().toLowerCase();

    switch (range) {
        case 'self':
            return true;
        case 'melee':
            return distance <= CURRENT_BATTLEFIELD.RANGE_MELEE;
        case 'very close':
            return distance <= CURRENT_BATTLEFIELD.RANGE_VERY_CLOSE;
        case 'close':
            return distance <= CURRENT_BATTLEFIELD.RANGE_CLOSE;
        case 'far':
            return distance <= CURRENT_BATTLEFIELD.RANGE_FAR;
        case 'very far':
             return distance <= CURRENT_BATTLEFIELD.RANGE_VERY_FAR;
        default:
            simLog(`(Warning: Unknown range name '${weaponRangeName}')`);
            return false;
    }
}

// --- MODIFIED: Added 'isSprint' flag ---
function moveAgentTowards(agent, target, gameState, isSprint = false) {
    // Sprints are a full Far range move, otherwise use agent's speed (Close)
    let budget = isSprint ? DAGGERHEART_RANGES.RANGE_FAR : agent.speed; 
    
    let currentX = agent.position.x;
    let currentY = agent.position.y;
    let moved = false;

    while (budget > 0) {
        let movedThisStep = false;
        const dx = target.position.x - currentX;
        const dy = target.position.y - currentY;

        if (getAgentDistance({position: {x: currentX, y: currentY}}, target) <= 1) {
            break; // Already in Melee
        }

        if (Math.abs(dx) > Math.abs(dy)) {
            let nextX = currentX + Math.sign(dx);
            if (!isCellOccupied(nextX, currentY, gameState, agent.id)) {
                currentX = nextX;
                movedThisStep = true;
            }
        } else {
            let nextY = currentY + Math.sign(dy);
            if (!isCellOccupied(currentX, nextY, gameState, agent.id)) {
                currentY = nextY;
                movedThisStep = true;
            }
        }

        if (!movedThisStep) { // Try diagonal/secondary axis if blocked
            if (Math.abs(dx) > Math.abs(dy)) { 
                let nextY = currentY + Math.sign(dy);
                if (dy !== 0 && !isCellOccupied(currentX, nextY, gameState, agent.id)) {
                    currentY = nextY;
                    movedThisStep = true;
                }
            } else { 
                let nextX = currentX + Math.sign(dx);
                if (dx !== 0 && !isCellOccupied(nextX, currentY, gameState, agent.id)) {
                    currentX = nextX;
                    movedThisStep = true;
                }
            }
        }

        if (!movedThisStep) {
            simLog(` -> ${agent.name} is blocked and cannot move further.`);
            break;
        }

        budget--;
        moved = true;
    }

    if (moved) {
        agent.position.x = currentX;
        agent.position.y = currentY;
        simLog(` -> ${agent.name} moves to (${currentX}, ${currentY})`);
    }
}
// --- END OF HELPER FUNCTIONS ---

// --- SHARED HELPER FUNCTIONS ---
function getAdversaryBpCost(adv) {
    if (!adv || !adv.type) return 0;
    // Normalize Type (Safety check)
    let type = adv.type;
    if (type.includes('Horde')) type = 'Horde';
    
    switch (type) {
        case 'Solo': return 5;
        case 'Bruiser': return 4;
        case 'Leader': return 3;
        case 'Standard': 
        case 'Horde': 
        case 'Ranged': 
        case 'Skulk': return 2;
        case 'Minion': 
        case 'Social': 
        case 'Support': return 1;
        default: return 0;
    }
}
// Expose to window for UI Controller
if (typeof window !== 'undefined') {
    window.getAdversaryBpCost = getAdversaryBpCost;
}