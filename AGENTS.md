---
description: Project context, game design pillars, architecture, and active iteration forks for Iron & Pines (WWII Slovenia asymmetric wargame).
---

# Iron & Pines — Workspace Context & Design Guide

## 1. Designer Vision & Core Pillars
- **Approach:** Mechanics-first board game design set in **WWII Slovenia (1941–1945, Axis Occupier vs. Slovenian Partisans / OF)**.
- **Inspirations & Guardrails:**
  - ***Root* + *COIN* Spatial Asymmetry:** Distinct physical pieces, movement networks, action verbs, and victory conditions colliding on one map. Core focus is **2 players** (~45–60 min), architected with modular faction mats so a 3rd faction can be added later without rewriting core systems.
  - ***Memoir '44* Clarity & Zero Lookup Tables:** Fast turns, clean rules, no Combat Results Tables or terrain modifier spreadsheets. Terrain and supply work physically through map geometry and simple hit caps/absorptions.
  - **NO Event Card Deck:** Unlike *Twilight Struggle*, do **not** introduce a large deck of unique historical event cards. Tactical mind-games come from **hidden board pieces** (face-down Partisan Brigades, Decoys, and Institutions) and **Order-token programming + Cooldown denial**.

## 2. Current v0.1 Architecture
- **`DESIGN.md`**: Full v0.1 tabletop ruleset, component manifesto, and 13-space Slovenia map graph:
  - **8 Rail Towns / Junctions** (*Jesenice, Maribor, Gorica/Tolmin, Ljubljana, Celje, Zidani Most, Postojna, Novo Mesto*) connected by **9 Rail Segments**. Axis units require an unbroken rail line to *Jesenice* or *Maribor* to stay Supplied, and must defend the **Adriatic** (→ *Postojna*) and **Balkan** (→ *Zidani Most*) trunk corridors.
  - **5 Wilderness Sanctuaries** (*Julian Alps, Cerkljansko & Trnovo, Notranjska & Karst, Kočevski Rog, Pohorje & Kozjansko*) nestled between rail lines where Partisans hide face-down Brigades, Decoys, and 3 fragile Institutions (*Franja Hospital*, *Base 20 HQ*, *Printing Press*).
- **`index.html` / `styles.css` / `game.js`**: Zero-dependency browser playtest prototype featuring:
  - Interactive Slovenia SVG board, BFS rail-supply solver, and operational combat log.
  - Playable modes: **Partisans vs. Axis AI**, **Axis vs. Partisan AI**, and **2P Hotseat**, plus an **`👁️ Peek`** fog-of-war inspector toggle.
  - Live **Designer Fork Toggles** in the top bar (v0.1 baseline simulated across 100 AI-vs-AI games at ~55% Partisan / 45% Axis win split).

## 3. Active Design Forks for Next Iterations
1. **Order Placement (Timing Bluff vs. Spatial Bluff):**
   - *Current v0.1:* Queue 3 of 5 Orders face-down in sequence slots (`1 → 2 → 3`) on the faction mat; pick map target upon reveal.
   - *Alternative to explore:* Place Order tokens face-down directly onto Slovenia map spaces/regions for spatial bluffing.
2. **Cooldown Lockout Rule (Live UI Toggle):**
   - *Self-Picked:* You choose 1 of your 3 played Orders to rest on Cooldown next round.
   - *Opponent-Locked:* Your opponent chooses 1 of your 3 played Orders to lock onto Cooldown next round.
3. **Combat Resolution (Live UI Toggle):**
   - *Root 2-Dice (`0–3`):* Attacker deals higher die, Defender deals lower die, capped by Combat Strength (with Town/Bunker cover & Partisan Ambush pre-roll hit).
   - *Diceless:* Deterministic strength-based casualties / secret Munitions commitment.

## 4. Prior Brainstorming History
- Originated in conversation `80049da9-753b-402d-a3d7-4396e1b6f9f7` (full transcript at `/Users/luka/.gemini/antigravity/brain/80049da9-753b-402d-a3d7-4396e1b6f9f7/.system_generated/logs/transcript.jsonl`). Keep `DESIGN.md` and the digital prototype synchronized whenever rules change.
