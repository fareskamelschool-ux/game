---
title: Rooms
---
# Rooms

## Startup
- Purpose: entry room that introduces the game.
- Visual: startup splash image. nn
- Outgoing connections:
  - `start-game` -> `Introduction`
  - `Mubasirroom` -> `MubasirRoom`

## Introduction
- Purpose: transition room that presents the intro sequence.
- Visual: intro video component.
- Outgoing connections:
  - `continue` -> `MubasirRoom`
  - `back-start` -> `Startup`

## MubasirRoom
- Purpose: tutorial/workspace room.
- Visual: workspace background and player character overlay.
- Outgoing connections:
  - `go-kadi-room` -> `KadiRoom`

## KadiRoom
- Purpose: legal authority room with a judicial atmosphere.
- Visual: `RoomKadi` background with a law-book setting.
- Room tone: formal, disciplined, and court-like to clearly communicate legal authority.
- Outgoing connections:
  - `back-mubasir` -> `MubasirRoom`

## Access Rules
- No key item is currently required to enter these rooms.
- Room transitions are currently controlled by `SimpleAction` buttons.
