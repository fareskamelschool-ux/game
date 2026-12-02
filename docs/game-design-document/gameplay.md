---
title: Gameplay
---
# Gameplay
The game combines room-based exploration, dialogue interactions, and item collection.
Players gather clues that can unlock new routes, dialogue branches, and key story decisions.

## Sultan Chamber Access Rule
To continue the investigation into the Sultan's private chambers (room 3), the player must first collect **Kadi Efendi's Ring**.
The room remains locked on the palace map until the ring alias (`kadi-efendi-ring`) is present in the player inventory.

To support narrative flow, the Kadi conversation also has an explicit finish state:
- when the player chooses **Stop talking**, the session flag code `kadi-dialogue-completed` is stored;
- this code is persisted in the same session state as other investigation flags and can be used for future branching.

## Warning for false accusations
When the player picks up **Kadi Efendi's Ring**, the game now immediately displays a warning that:
1. the ring is only circumstantial evidence;
2. false accusations can lead to serious legal consequences;
3. testimonies and documents should be verified before accusing a suspect.

This warning is shown at pickup time because that is the most logical moment where the player first receives potentially dangerous evidence.
The same warning is also stored in the player session warning log (`warningLog`) for technical traceability.
