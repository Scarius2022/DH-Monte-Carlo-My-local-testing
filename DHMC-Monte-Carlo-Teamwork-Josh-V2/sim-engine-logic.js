// --- LOGIC ENGINE ---
// Handles decision making, turn structure, spotlight management, and high-level state checks.

function findNextLivingPC(gameState) {
    const { players, lastPlayerSpotlight } = gameState;
    let nextIndex = (lastPlayerSpotlight + 1) % players.length;

    for (let i = 0; i < players.length; i++) {
        if (players[nextIndex].current_hp > 0) {
            return nextIndex;
        }
        nextIndex = (nextIndex + 1) % players.length;
    }

    return -1;
}

function determineNextSpotlight(lastOutcome, gameState) {
    simLog(` Control Flow: Last outcome was [${lastOutcome}]`);

    if (isCombatOver(gameState)) {
        simLog(` --- Combat is Over ---`);
        return;
    }

    let nextPCIndex;
    switch (lastOutcome) {
        case 'CRITICAL_SUCCESS':
        case 'PC_DOWN':
            nextPCIndex = findNextLivingPC(gameState);
            if (nextPCIndex === -1) return;
            gameState.spotlight = nextPCIndex;
            simLog(` Spotlight passes to PC: ${gameState.players[nextPCIndex].name}`, 'log-flow');
            break;

        case 'SUCCESS_WITH_HOPE':
            if (gameState.fear > 0 && Math.random() < 0.5) {
                simLog(`PC succeeded with Hope, but GM spends 1 Fear to seize the spotlight!`);
                gameState.fear = Math.max(0, gameState.fear - 1);
                simLog(` GM Fear: ${gameState.fear}`);
                gameState.spotlight = 'GM';
            } else {
                nextPCIndex = findNextLivingPC(gameState);
                if (nextPCIndex === -1) return;
                gameState.spotlight = nextPCIndex;
                simLog(` Spotlight passes to PC: ${gameState.players[nextPCIndex].name}`, 'log-flow');
            }
            break;

        case 'SUCCESS_WITH_FEAR':
        case 'FAILURE_WITH_HOPE':
        case 'FAILURE_WITH_FEAR':
            gameState.spotlight = 'GM';
            simLog(` Spotlight seized by GM!`, 'log-flow');
            break;

        case 'GM_TURN_COMPLETE':
            nextPCIndex = findNextLivingPC(gameState);
            if (nextPCIndex === -1) return;
            gameState.spotlight = nextPCIndex;
            simLog(` Spotlight returns to PC: ${gameState.players[nextPCIndex].name}`, 'log-flow');
            break;

        case 'COMBAT_OVER':
            break;
    }
}

function executePCTurn(player, gameState) {
    let targets = gameState.adversaries.filter(a => a.current_hp > 0);
    if (targets.length === 0) return 'COMBAT_OVER';

    const target = targets.sort((a, b) => {
        let distA = getAgentDistance(player, a);
        let distB = getAgentDistance(player, b);
        return distA - distB;
    })[0];

    simLog(`> ${player.name}'s turn (targeting ${target.name} at (${target.position.x}, ${target.position.y}))...`, 'log-player');

    const chosenAction = choosePCAction(player, target, gameState);
    let result;

    if (chosenAction) {
        switch (chosenAction.type) {
            case 'DOMAIN_ACTION': // MODIFIED
                // Pass the card, the specific action's effect, and the target
                result = executePCDomainAction(player, chosenAction.card, chosenAction.actionInfo, target, gameState);
                break;
            case 'ATTACK':
                result = executePCBasicAttack(player, target, gameState);
                break;
            default:
                simLog(`(ERROR: Unknown action type: ${chosenAction.type})`);
                result = { outcome: 'FAILURE_WITH_FEAR' }; // Failsafe
        }
    } else {
        simLog(` -> ${target.name} is out of range of all options. Moving closer (Agility Roll).`);
        // NEW: This is a "Sprint" action and must use scene difficulty
        moveAgentTowards(player, target, gameState, true); // true = isSprint

        simLog(` -> Making Agility roll to move...`);
        result = executeActionRoll(gameState.sceneDifficulty, player.traits.agility || 0, 0);
        simLog(` Roll: agility (${player.traits.agility || 0}) | Total ${result.total} vs Diff ${gameState.sceneDifficulty} (${result.outcome})`);
    }

    processRollResources(result, gameState, player);
    return result.outcome;
}

function choosePCAction(player, target, gameState) {
    let possibleActions = [];

    // --- 1. GATHER ALL POSSIBLE ACTIONS ---

    // Iterate through domain cards
    for (const card of player.domainCards) {
        if (!card.parsed_effect) continue;

        // Handle single-action cards
        if (card.parsed_effect.type === 'action') {
            if (isCombatRelevant(card.parsed_effect) && isCardActionPossible(player, card, card.parsed_effect, target, gameState)) {
                possibleActions.push({
                    type: 'DOMAIN_ACTION',
                    card: card,
                    actionInfo: card.parsed_effect,
                    name: card.name
                });
            }
        }
        // Handle multi-action cards (Grimoires)
        else if (card.parsed_effect && Array.isArray(card.parsed_effect.spells)) {
            simLog(`Checking grimoire`);
            for (const spellAction of card.parsed_effect.spells) {
                if (isCombatRelevant(spellAction) && isCardActionPossible(player, card, spellAction, target, gameState)) {
                    possibleActions.push({
                        type: 'DOMAIN_ACTION',
                        card: card,
                        actionInfo: spellAction,
                        name: `${spellAction.name} (from ${card.name})`
                    });
                }
            }
        }
    }

    // Add basic weapon attack
    const weaponRange = player.primary_weapon.range;
    if (isTargetInRange(player, target, weaponRange)) {
        possibleActions.push({
            type: 'ATTACK',
            name: `Basic Attack (${player.primary_weapon.name})`
        });
    }

    if (possibleActions.length === 0) {
        return null; // No actions are possible, will default to moving
    }

    // --- 2. TACTICAL SCORING ENGINE ---
    // Calculate a score for each action based on the current context
    let scoredActions = possibleActions.map(action => {
        let score = 0;

        // --- Base Scores ---
        if (action.type === 'DOMAIN_ACTION') {
            score += 10;

            // CRITICAL FIX: Deprioritize Narrative-only effects in combat
            if (action.actionInfo && action.actionInfo.actions && action.actionInfo.actions.some(a => a.action_type === 'NARRATIVE_EFFECT')) {
                simLog(` -> (Tactical) ${action.name} penalized: narrative-only effect.`);
                score -= 20;
            }

            if (action.actionInfo.cost && action.actionInfo.cost.type === 'hope') {
                score -= 5;
            }
        } else if (action.type === 'ATTACK') {
            score += 5;
        }

        // --- Contextual Analysis ---
        if (target) {
            // UPDATED: Use Unified State Check for Tactical Advantage
            const combatState = getCombatState(player, target, gameState);

            // If we have advantage, we want to make attacks that count
            if (combatState.hasAdvantage) {
                // If action deals damage, boost score significantly
                if (action.type === 'ATTACK' || (action.actionInfo && action.actionInfo.actions.some(a => a.action_type === 'DEAL_DAMAGE' || a.action_type === 'WEAPON_ATTACK'))) {
                    simLog(` -> (Tactical) ${action.name} boosted: Advantage on attack.`);
                    score += 20;
                }
            }

            // Tactic: Conservation (Don't Overkill)
            // If target is very low HP, deprioritize expensive spells
            const isHighCost = action.actionInfo && action.actionInfo.cost && action.actionInfo.cost.type === 'hope';
            if (isHighCost && target.current_hp <= 2) {
                simLog(` -> (Tactical) ${action.name} penalized: target is weak (save resources).`);
                score -= 15;
            }

            // Tactic: Execute (Finish off low HP targets)
            if (action.type === 'ATTACK' && target.current_hp <= 2) {
                simLog(` -> (Tactical) Basic Attack boosted: finishing off target.`);
                score += 15;
            }

            // Tactic: Apply Conditions
            if (action.actionInfo && action.actionInfo.actions && action.actionInfo.actions.some(a => a.action_type === 'APPLY_CONDITION')) {
                const conditionAction = action.actionInfo.actions.find(a => a.action_type === 'APPLY_CONDITION');
                // Robust check: Ensure target doesn't already have this condition
                if (conditionAction && !target.conditions.includes(conditionAction.condition)) {
                    simLog(` -> (Tactical) ${action.name} boosted: applies new condition.`);
                    score += 10;
                }
            }
        }

        return { action, score, name: action.name };
    });

    // --- 3. FINAL DECISION ---
    // Sort by score descending
    scoredActions.sort((a, b) => b.score - a.score);

    // Log the thought process
    simLog(` -> ${player.name} tactics: [${scoredActions.map(a => `${a.name} (${a.score})`).join(', ')}]`);

    // Pick the winner
    const bestAction = scoredActions[0].action;
    simLog(` -> Decided on: ${bestAction.name || 'Unkown Action'}`);
    return bestAction;
}

// GM Turn Logic
function executeGMTurn(gameState) {
    // 1. Identify Valid Options
    let options = [];

    // Option A: Adversary Action
    let bestAdversary = getAdversaryToAct(gameState);
    if (bestAdversary) {
        options.push({
            type: 'ADVERSARY',
            data: bestAdversary,
            score: 10 // Baseline priority
        });
    }

    // Option B: Environment Action
    if (activeEnvironment && activeEnvironment.features) {
        const validEnvActions = activeEnvironment.features.filter(f =>
            f.type === 'action' &&
            f.parsed_effect &&
            (!f.cost || (f.cost.type === 'fear' && f.cost.value <= gameState.fear))
        );

        for (const envAction of validEnvActions) {
            options.push({
                type: 'ENVIRONMENT',
                data: envAction,
                score: 15 // Higher priority to make environments feel impactful when affordable
            });
        }
    }

    if (options.length === 0) {
        simLog(` (No living adversaries, environment, or players left.)`);
        return 'COMBAT_OVER';
    }

    // 2. Make Decision (Simple Weighted Random or Priority)
    // For now, sort by score and add randomness
    options.sort((a, b) => b.score - a.score);
    const chosenOption = options[0]; // Pick best available

    // 3. Execute
    if (chosenOption.type === 'ADVERSARY') {
        simLog(`> GM SPOTLIGHT:`, 'log-gm');
        performAdversaryAction(chosenOption.data.adversary, chosenOption.data.target, gameState);
    } else if (chosenOption.type === 'ENVIRONMENT') {
        performEnvironmentAction(chosenOption.data, gameState);
    }

    // 4. Handle Extra Fear Spends (Legacy Logic - simplified)
    // Only attempt extra adversary actions if we didn't just wipe everyone out
    if (!isCombatOver(gameState) && gameState.fear > 0 && Math.random() < 0.3) {
        // Small chance to chain another adversary action if Fear allows
        let extraAdversary = getAdversaryToAct(gameState, [chosenOption.data.adversary?.id]);
        if (extraAdversary) {
            simLog(` GM decides to spend Fear for an *additional* spotlight...`);
            gameState.fear = Math.max(0, gameState.fear - 1);
            performAdversaryAction(extraAdversary.adversary, extraAdversary.target, gameState);
        }
    }

    return 'GM_TURN_COMPLETE';
}

function isCombatOver(gameState) {
    const playersAlive = gameState.players.some(p => p.current_hp > 0);
    const adversariesAlive = gameState.adversaries.some(a => a.current_hp > 0);

    if (!playersAlive) {
        simLog('--- All players are defeated! ---');
        return true;
    }
    if (!adversariesAlive) {
        simLog('--- All adversaries are defeated! ---');
        return true;
    }
    return false;
}