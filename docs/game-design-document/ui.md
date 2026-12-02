---
title: UI
---
# UI

## Visual Direction
- The UI uses a retro pixel-art style with clear room imagery and high contrast text.
- For legal scenes, the tone must feel formal and authoritative.

## KadiRoom UX/UI (Think-Make-Check)
### Think
- Goal: make the legal context immediately recognizable for players.
- Hypothesis: a room image with law books and a strict layout communicates authority without extra tutorial text.
- Constraint: must render on both desktop and mobile without layout issues.

### Make
- Added `KadiRoom` with image reference `RoomKadi`.
- Added direct navigation from `MubasirRoom` to `KadiRoom`.
- Added room description text emphasizing judicial tone and authority.

### Check
- Room loads through normal game flow (`MubasirRoom` -> `KadiRoom`) without runtime errors.
- Description text clearly states legal/judicial atmosphere.
- Existing canvas layout remains responsive because the new room uses the same rendering pipeline as other rooms.
