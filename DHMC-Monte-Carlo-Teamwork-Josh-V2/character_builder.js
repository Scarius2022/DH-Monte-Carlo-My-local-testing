/* Character Builder Logic v5
 * Fixes: Subclass Dropdown, Weapon Display (Attack vs Damage), Armor Descriptions
 */

const CLASS_DOMAINS = {
    "Bard": ["Grace", "Codex"], "Druid": ["Sage", "Arcana"], "Guardian": ["Valor", "Blade"],
    "Ranger": ["Bone", "Sage"], "Rogue": ["Midnight", "Grace"], "Seraph": ["Splendor", "Valor"],
    "Sorcerer": ["Arcana", "Midnight"], "Warrior": ["Blade", "Bone"], "Wizard": ["Codex", "Splendor"]
};

const BUILDER_STATE = {
    classKey: "",
    strictMode: true
};

function initCharacterBuilder() {
    console.log('Initializing Builder...');
    if (!document.getElementById('builder-modal')) return;

    if (typeof CLASS_FEATURES === 'undefined') {
        console.error('CRITICAL: CLASS_FEATURES library not found. Check script loading order.');
        return;
    }
    if (typeof WEAPON_LIBRARY === 'undefined') {
        console.error('CRITICAL: WEAPON_LIBRARY library not found. Check script loading order.');
        return;
    }
    if (typeof ARMOR_LIBRARY === 'undefined') {
        console.error('CRITICAL: ARMOR_LIBRARY library not found. Check script loading order.');
        return;
    }

    try {
        populateDropdown('builder-class', CLASS_FEATURES);
        populateDropdown('builder-ancestry', ANCESTRY_LIBRARY);
        populateDropdown('builder-community', COMMUNITY_LIBRARY);
        
        populateDropdown('builder-armor', ARMOR_LIBRARY, (item) => `${item.name} (Score: ${item.base_score})`);

        // Smart Weapon Formatter: "Warhammer (Strength)"
        populateDropdown('builder-weapon-1', WEAPON_LIBRARY, (w) => `${w.name} (${w.trait.toUpperCase()})`);
        populateDropdown('builder-weapon-2', WEAPON_LIBRARY, (w) => `${w.name} (${w.trait.toUpperCase()})`);
    } catch (e) {
        console.error("Error populating dropdowns:", e);
    }

    // Listeners
    const inputs = ['builder-class', 'builder-subclass', 'builder-ancestry', 'builder-community', 'builder-armor', 'builder-weapon-1', 'builder-weapon-2', 'builder-name', 'builder-level'];
    inputs.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('change', () => {
                if (id === 'builder-class') updateSubclassOptions();
                updateDomainCardOptions(); 
                renderCharacterSheet();    
            });
        }
    });
    
    document.getElementById('builder-strict-mode').addEventListener('change', (e) => {
        BUILDER_STATE.strictMode = e.target.checked;
        updateDomainCardOptions();
        renderCharacterSheet();
    });

    // Trait Validation
    document.querySelectorAll('.trait-input').forEach(input => {
        input.addEventListener('input', validateTraits);
    });

    updateDomainCardOptions();
}

function populateDropdown(elementId, library, formatter = null) {
    const select = document.getElementById(elementId);
    if (!select) return;
    
    select.innerHTML = '<option value="">-- Select --</option>';
    Object.keys(library).sort().forEach(key => {
        const item = library[key];
        const option = document.createElement('option');
        option.value = key;
        option.textContent = formatter ? formatter(item) : (item.name || key);
        select.appendChild(option);
    });
}

// --- FIXED SUBCLASS LOGIC ---
function updateSubclassOptions() {
    const select = document.getElementById('builder-subclass');
    const classVal = document.getElementById('builder-class').value;
    
    select.innerHTML = '<option value="">-- Select --</option>';
    select.disabled = true; // Default disabled
    BUILDER_STATE.classKey = classVal;

    if (classVal && CLASS_FEATURES[classVal]) {
        const subclasses = CLASS_FEATURES[classVal].subclasses || {};
        const keys = Object.keys(subclasses);
        
        if (keys.length > 0) {
            select.disabled = false; // Enable ONLY if we found subclasses
            keys.forEach(key => {
                const option = document.createElement('option');
                option.value = key;
                option.textContent = key;
                select.appendChild(option);
            });
        }
    }
    renderCharacterSheet();
}

function updateDomainCardOptions() {
    const container = document.getElementById('builder-cards-container');
    const msg = document.getElementById('domain-filter-msg');
    container.innerHTML = '';

    let validDomains = [];
    if (BUILDER_STATE.strictMode && BUILDER_STATE.classKey) {
        validDomains = CLASS_DOMAINS[BUILDER_STATE.classKey] || [];
        msg.textContent = `Showing Level 1 cards for: ${validDomains.join(', ')}`;
        msg.style.color = "#88ff88";
    } else if (BUILDER_STATE.strictMode && !BUILDER_STATE.classKey) {
        msg.textContent = "Select a Class to see cards.";
        return; 
    } else {
        msg.textContent = "Freeform: Showing ALL Level 1 cards.";
        msg.style.color = "#ffaa88";
        validDomains = null; 
    }

    const currentlyChecked = Array.from(container.querySelectorAll('input:checked')).map(i => i.value);

    Object.keys(DOMAIN_CARD_LIBRARY).forEach(key => {
        const card = DOMAIN_CARD_LIBRARY[key];
        if (card.level === 1) {
            if (validDomains === null || validDomains.includes(card.domain)) {
                const div = document.createElement('div');
                div.className = "card-option";
                div.style.borderBottom = "1px solid #333"; 
                div.style.padding = "5px";
                div.title = card.description || "No description.";
                
                const checkbox = document.createElement('input');
                checkbox.type = "checkbox";
                checkbox.id = `card-${key}`;
                checkbox.value = key;
                checkbox.onchange = renderCharacterSheet;
                if (currentlyChecked.includes(key)) checkbox.checked = true;

                const label = document.createElement('label');
                label.htmlFor = `card-${key}`;
                label.innerHTML = `<strong style="color:#ddd;">${card.name}</strong> <span style="color:#888; font-size:0.8em;">(${card.domain})</span>`;
                label.style.cursor = "help";
                
                div.appendChild(checkbox);
                div.appendChild(label);
                container.appendChild(div);
            }
        }
    });
}

// --- LIVE SHEET RENDERER ---
function renderCharacterSheet() {
    const pane = document.getElementById('builder-details-pane');
    let html = "";

    const name = document.getElementById('builder-name').value || "Name";
    const lvl = document.getElementById('builder-level').value || 1;

    // 0. HEADER
    html += `<div style="border-bottom:2px solid #555; margin-bottom:10px; padding-bottom:5px;">
        <h2 style="margin:0; color:#fff;">${name}</h2>
        <span style="color:#aaa;">Level ${lvl} Hero</span>
    </div>`;

    // 1. CLASS
    const classKey = document.getElementById('builder-class').value;
    if (classKey && CLASS_FEATURES[classKey]) {
        const cls = CLASS_FEATURES[classKey];
        html += `<div class="sheet-section" style="margin-bottom:15px; border-left: 3px solid #4a90e2; padding-left:10px;">
            <h3 style="margin:0; color:#4a90e2;">${cls.name}</h3>
            <div style="font-size:0.85em; color:#ccc;">Spellcast Trait: <strong style="color:#fff;">${(cls.spellcast_trait || "None").toUpperCase()}</strong></div>
            <p style="margin:5px 0; font-style:italic; font-size:0.9em;">${cls.description}</p>
            <div style="background:#333; padding:8px; margin-top:8px; border-radius:4px;">
                <strong style="color:#ffd700;">HOPE: ${cls.hope_feature.name}</strong><br>
                <span style="font-size:0.9em;">${cls.hope_feature.description}</span>
            </div>`;
        if (cls.features) {
            html += `<ul style="padding-left:20px; margin:5px 0;">`;
            cls.features.forEach(f => html += `<li><strong>${f.name}:</strong> <span style="font-size:0.9em;">${f.description}</span></li>`);
            html += `</ul>`;
        }
        html += `</div>`;
    }

    // 2. SUBCLASS
    const subKey = document.getElementById('builder-subclass').value;
    if (classKey && subKey && CLASS_FEATURES[classKey].subclasses[subKey]) {
        const features = CLASS_FEATURES[classKey].subclasses[subKey];
        html += `<div class="sheet-section" style="margin-bottom:15px; border-left: 3px solid #e24a4a; padding-left:10px;">
            <h3 style="margin:0; color:#e24a4a;">${subKey}</h3>
            <ul style="padding-left:20px; margin:5px 0;">`;
        features.forEach(f => html += `<li><strong>${f.name}:</strong> <span style="font-size:0.9em;">${f.description}</span></li>`);
        html += `</ul></div>`;
    }

    // 3. ANCESTRY & COMMUNITY
    const ancKey = document.getElementById('builder-ancestry').value;
    const comKey = document.getElementById('builder-community').value;
    if (ancKey && ANCESTRY_LIBRARY[ancKey]) {
        const anc = ANCESTRY_LIBRARY[ancKey];
        html += `<div class="sheet-section" style="margin-bottom:10px;">
            <strong style="color:#56fca2;">Ancestry: ${anc.name}</strong>
            <ul style="padding-left:20px; margin:5px 0; font-size:0.9em;">`;
        if(anc.features) anc.features.forEach(f => html += `<li><strong>${f.name}:</strong> ${f.description || ""}</li>`);
        html += `</ul></div>`;
    }
    if (comKey && COMMUNITY_LIBRARY[comKey]) {
        const com = COMMUNITY_LIBRARY[comKey];
        html += `<div class="sheet-section" style="margin-bottom:15px;">
            <strong style="color:#d656fc;">Community: ${com.name}</strong>
            <ul style="padding-left:20px; margin:5px 0; font-size:0.9em;">`;
        if(com.features) com.features.forEach(f => html += `<li><strong>${f.name}:</strong> ${f.description || ""}</li>`);
        html += `</ul></div>`;
    }

    // 4. LOADOUT (Corrected Weapons)
    html += `<hr style="border-color:#444;">`;
    
    const w1Key = document.getElementById('builder-weapon-1').value;
    const w2Key = document.getElementById('builder-weapon-2').value;
    
    [w1Key, w2Key].forEach((key, idx) => {
        if (key && WEAPON_LIBRARY[key]) {
            const w = WEAPON_LIBRARY[key];
            const featureName = (w.feature && w.feature.name) ? w.feature.name : (w.feature || "");
            const featureDesc = (w.feature && w.feature.description) ? w.feature.description : "";
            // Daggerheart Logic: Trait for Attack, Static Die for Damage
            const trait = w.trait ? w.trait.toUpperCase() : "-";
            const flat = w.flat_bonus > 0 ? `+${w.flat_bonus}` : "";
            
            html += `<div style="margin-bottom:10px; background:#222; padding:5px; border-radius:4px;">
                <strong style="color:#bbb;">${idx === 0 ? 'Primary' : 'Secondary'}: ${w.name}</strong>
                ${featureName ? `<span style="color:#ffcc80; font-size:0.85em;"> (${featureName})</span>` : ""}
                <br>
                <div style="display:flex; gap:15px; font-size:0.9em; margin-top:2px;">
                    <span>Attack: <strong style="color:#fff;">${trait}</strong></span>
                    <span>Damage: <strong style="color:#88ff88;">${w.damage_die}${flat}</strong> (${w.type})</span>
                </div>
                <div style="font-size:0.8em; color:#888; margin-top:2px;">${w.range} | ${w.burden}</div>
                ${featureDesc ? `<div style="font-size:0.8em; color:#ffcc80; margin-top:2px;">${featureDesc}</div>` : ""}
            </div>`;
        }
    });

    // Armor (Corrected Features)
    const armKey = document.getElementById('builder-armor').value;
    if (armKey && ARMOR_LIBRARY[armKey]) {
        const a = ARMOR_LIBRARY[armKey];
        const maj = a.base_thresholds.major + parseInt(lvl);
        const sev = a.base_thresholds.severe + parseInt(lvl);
        
        // Extract description
        let featureName = "", featureDesc = "";
        if (a.feature) {
            featureName = a.feature.name;
            featureDesc = a.feature.description || "";
        }
        
        html += `<div style="margin-top:10px;">
            <strong style="color:#bbb;">Armor: ${a.name}</strong>
            <div style="font-size:0.9em;">Score: ${a.base_score} | Thresholds: <span style="color:#88ff88;">1 / ${maj} / ${sev}</span></div>
            ${featureName ? `<div style="font-size:0.85em; color:#ffcc80;"><strong>${featureName}:</strong> ${featureDesc}</div>` : ""}
        </div>`;
    }

    // 5. CARDS
    const selectedCards = Array.from(document.querySelectorAll('#builder-cards-container input:checked'));
    if (selectedCards.length > 0) {
        html += `<hr style="border-color:#444;"><h4 style="margin:5px 0;">Domain Cards</h4>`;
        selectedCards.forEach(cb => {
            const card = DOMAIN_CARD_LIBRARY[cb.value];
            html += `<div style="margin-bottom:10px; background:#333; padding:8px; border-left:4px solid #ffd700;">
                <strong>${card.name}</strong> <span style="font-size:0.8em; color:#aaa;">(${card.domain} ${card.level})</span><br>
                <span style="font-size:0.9em; display:block; margin-top:3px;">${card.description}</span>
            </div>`;
        });
    }

    pane.innerHTML = html;
}

function validateTraits() {
    const inputs = document.querySelectorAll('.trait-input');
    const values = Array.from(inputs).map(i => parseInt(i.value) || 0).sort((a,b) => b-a);
    const standardArray = [2, 1, 1, 0, 0, -1];
    
    const isValid = values.every((val, index) => val === standardArray[index]);
    const msg = document.getElementById('trait-validation-msg');
    
    if (isValid) {
        msg.innerHTML = "<span style='color:#88ff88'>✓ Standard Array Valid</span>";
        return true;
    } else {
        msg.innerHTML = "<span style='color:#ff8888'>⚠ Traits must match: 2, 1, 1, 0, 0, -1</span>";
        return false;
    }
}

function saveBuilderCharacter() {
    if (BUILDER_STATE.strictMode && !validateTraits()) {
        alert("Strict Mode is ON: Traits must match Standard Array (2, 1, 1, 0, 0, -1).");
        return;
    }

    const schema = {
        name: document.getElementById('builder-name').value || "Unnamed",
        level: parseInt(document.getElementById('builder-level').value) || 1,
        class_key: document.getElementById('builder-class').value,
        subclass_key: document.getElementById('builder-subclass').value,
        ancestry_key: document.getElementById('builder-ancestry').value,
        community_key: document.getElementById('builder-community').value,
        traits: {
            strength: parseInt(document.getElementById('trait-str').value) || 0,
            agility: parseInt(document.getElementById('trait-agi').value) || 0,
            finesse: parseInt(document.getElementById('trait-fin').value) || 0,
            instinct: parseInt(document.getElementById('trait-ins').value) || 0,
            presence: parseInt(document.getElementById('trait-pre').value) || 0,
            knowledge: parseInt(document.getElementById('trait-kno').value) || 0
        },
        stats_snapshot: { max_hp: 6, max_stress: 5, evasion: 10, armor_slots: 0 },
        active_loadout: {
            primary_weapon_key: document.getElementById('builder-weapon-1').value,
            secondary_weapon_key: document.getElementById('builder-weapon-2').value || null,
            armor_key: document.getElementById('builder-armor').value || null,
            domain_card_keys: Array.from(document.querySelectorAll('#builder-cards-container input:checked')).map(cb => cb.value)
        },
        experiences: [document.getElementById('builder-exp-1').value, document.getElementById('builder-exp-2').value].filter(e => e),
        current_state: {}
    };

    try {
        const hydratedAgent = hydratePlayerAgent(schema);
        if (typeof activeParty !== 'undefined') {
            if (typeof playerPool !== 'undefined') playerPool.push(hydratedAgent);
            if (typeof window.renderPools === 'function') window.renderPools();
        }
        closeBuilderModal();
    } catch (e) {
        console.error("Builder Error:", e);
        alert("Error creating character. Check console.");
    }
}

function openBuilderModal() {
    document.getElementById('builder-modal').style.display = 'flex';
    initCharacterBuilder();
}

function closeBuilderModal() {
    document.getElementById('builder-modal').style.display = 'none';
}