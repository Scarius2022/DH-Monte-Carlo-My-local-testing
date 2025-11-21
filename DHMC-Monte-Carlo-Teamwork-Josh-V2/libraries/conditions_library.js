const CONDITION_LIBRARY = {
    "Vulnerable": {
        "name": "Vulnerable",
        "type": "Condition",
        "description": "Attacks against this target have advantage.",
        "parsed_effect": {
            "passives": [
                {
                    "trigger": "CHECK_INCOMING_ADVANTAGE",
                    "action_type": "GRANT_ADVANTAGE"
                }
            ]
        }
    },
    "Restrained": {
        "name": "Restrained",
        "type": "Condition",
        "description": "Target cannot move.",
        "parsed_effect": {
            "passives": [
                {
                    "trigger": "CHECK_CAPABILITIES",
                    "action_type": "PREVENT_MOVEMENT"
                }
            ]
        }
    },
    "Hidden": {
        "name": "Hidden",
        "type": "Condition",
        "description": "Target is unseen. Attacks against it have disadvantage, and its attacks have advantage.",
        "parsed_effect": {
            "passives": [
                {
                    "trigger": "CHECK_OUTGOING_ADVANTAGE",
                    "action_type": "GRANT_ADVANTAGE"
                },
                {
                    "trigger": "CHECK_INCOMING_ADVANTAGE",
                    "action_type": "GRANT_DISADVANTAGE"
                }
            ]
        }
    }
};