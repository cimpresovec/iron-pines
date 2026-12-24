# Prototype Blueprint v0.8 — *Iron & Pines* (Working Title)

**Core Pitch:** A 2-player (expandable to 3), 45–60 minute asymmetric tactical wargame of WWII Partisan warfare in Slovenia (1941–1945). Zero event cards, zero lookup tables, zero extra currencies—driven by **two-shape physical secrecy**, **4-order cooldown sacrifice**, and **rail-supply geometry**.

---

## 1. The Slovenia Map Graph (13 Spaces)

The map uses **two contrasting space types**:
* **8 Rail Towns (Rectangles):** Connected by **9 Rail Segments** (`===`). Fast movement and defensive cover for the Axis. Four outer junctions act as **Border Anchors** (Austria, Italy, Balkans).
* **5 Wilderness Sanctuaries (Rounded Nodes):** Nestled inside the rail loops (`-.->`). Safe hidden staging areas for Partisans; slow, hazardous terrain for the Axis.

```mermaid
flowchart TD
    JES["Rail Anchor: Jesenice (Austria)"]
    MAR["Rail Anchor: Maribor (Austria)"]
    GOR["Town: Tolmin / Gorica"]
    LJU["Capital Hub: Ljubljana"]
    CEL["Town: Celje"]
    ZID["Rail Anchor: Zidani Most (Balkans Junction)"]
    POS["Rail Anchor: Postojna (Adriatic Exit)"]
    NOV["Town: Novo Mesto"]

    W_ALP(["Wilderness: Julian Alps"])
    W_CER(["Wilderness: Cerkljansko & Trnovo"])
    W_KAR(["Wilderness: Notranjska & Snežnik"])
    W_KOC(["Wilderness: Kočevski Rog"])
    W_POH(["Wilderness: Pohorje & Savinja"])

    %% Rail Network (9 Segments)
    JES === LJU
    JES === GOR
    GOR === POS
    LJU === POS
    LJU === ZID
    LJU === NOV
    NOV === ZID
    MAR === CEL
    CEL === ZID

    %% Wilderness Adjacencies
    W_ALP -.-> JES
    W_ALP -.-> GOR
    W_ALP -.-> LJU

    W_CER -.-> GOR
    W_CER -.-> POS
    W_CER -.-> LJU

    W_KAR -.-> POS
    W_KAR -.-> LJU
    W_KAR -.-> NOV

    W_KOC -.-> LJU
    W_KOC -.-> NOV
    W_KOC -.-> ZID

    W_POH -.-> MAR
    W_POH -.-> CEL
    W_POH -.-> ZID
```

> [!TIP]
> **Why this topology works:** To reach **Italy (Postojna)** or **the Balkans (Zidani Most)** from **Austria (Jesenice / Maribor)**, Axis supply *must* pass through rail segments bordered by Wilderness zones. Cutting **Ljubljana–Postojna** forces the Axis onto the western Alpine bypass (**Jesenice–Tolmin–Postojna**); cutting **Celje–Zidani Most** shifts all Balkan traffic onto **Jesenice–Ljubljana–Zidani Most**.

### Strategic Rail Corridors (Checked Every Round)
1. **The Adriatic Corridor (Austria → Italy):** Unbroken rail path from *Jesenice* or *Maribor* to *Postojna*.
2. **The Balkan Corridor (Austria → Balkans):** Unbroken rail path from *Jesenice* or *Maribor* to *Zidani Most*.

---

## 2. Asymmetric Forces & Two-Shape Physical Secrecy (Paper Playtest Kit)

| Faction | Pieces | Visibility & Movement Rules |
| :--- | :--- | :--- |
| **Axis (Occupier)** | **11 Garrisons** (`1 Str` cubes: 9 on map — Ljubljana ×3, Maribor ×2, Jesenice, Celje, Zidani Most, Postojna — plus 2 Reserve)<br>**3 Bunker tokens** (1 starts in Ljubljana, 2 Reserve) | **100% Visible.**<br>• *Supply Rule:* An Axis Town that cannot trace an unbroken rail line to a clear *Jesenice* or *Maribor* (passing through no Partisan-held or **Contested** Towns) is **Isolated** (cannot use *Engineer & Fortify*, and Reserve reinforcements require a clear Jesenice or Maribor—but local units can still ride intact rails via *Rail Transit*, *Sweep*, and *Assault*!). Contested Towns (`g > 0` & `p > 0`) block Axis rail supply/transit and score no Partisan Liberation until cleared. |
| **Partisans (OF)** | **🟢 10 Round Mobile Discs:**<br>• 5× *Brigade* (`1 Str`)<br>• 2× *Shock Brigade* (`2 Str`)<br>• 3× *Decoy / Rumor* (`0 Str`)<br><br>**🟩 5 Square Immovable Base Tiles:**<br>• 1× *🏥 Franja Hospital* (`0 Str`)<br>• 1× *📻 Base 20 HQ* (`0 Str`)<br>• 1× *📰 Printing Press* (`0 Str`)<br>• 2× *🏚️ Fake Base / Empty Camp* (`0 Str`) | **Self-Enforcing Two-Shape Secrecy:**<br>• **Round Discs** share identical green backs and are the **only** tokens that can *Slip*, *Sabotage*, or *Ambush*.<br>• **Square Base Tiles** share identical backs and **never move**. All 5 start face-down at Setup (**1 per Wilderness**, alongside 1 Round Disc per Wilderness—zero Reserve Institutions = 100% verifiable with zero placement leaks!).<br>• Swept **Fake Bases** are permanently removed (`5 → 4 → 3` forests left to hunt); discovered real Institutions remain permanently face-up.<br>• **The 3 Real Institutions:**<br>  1. *🏥 Franja Hospital:* Prevents 1 Partisan Brigade battle loss per round in **Wilderness battles**.<br>  2. *📻 Base 20 HQ:* Reveals Axis's **Slot #1** plotted Order only (keeping Slot #2 hidden!) + 3 Slips instead of 2.<br>  3. *📰 Printing Press:* Grants `+1 Liberation` each round end while alive. |

**Shared Tracks & Markers:**
* **6× Sabotage Markers** (placed directly onto Rail Segments `===` to sever them).
* **Round Marker:** Rounds `1` to `8`.
* **Reich Supply Track:** Default **Attrition `6 / 6` (No Regen)**; live fork options for **Hard Attrition `5/5`**, **Standard Attrition `7/7`**, **Tight Regen `6/8`**, and **Classic `8/10`**. Collapses at `0`.
* **Liberation Track:** Starts at `0` (Partisans win instantly at `17`).

---

## 3. Round Structure & 4 Essential Orders (Queue 2 of 3 Available)

Each player has **4 core Order Tokens** (zero filler!). In Round 1, choose **2 of 4**; from Round 2 onward, **1 Order sits on Cooldown**, so you secretly pick **2 of your 3 available Orders**—preserving both hidden selection AND sequence bluffing!

### Phase A: Plot (Simultaneous Selection & Timing Mind-Game)
Both players secretly place **2 Orders** face-down in Slots `1` and `2 ❄️` on their mat.

### Phase B: Reveal & Execute (Alternating Initiative)
On **Odd Rounds (`1, 3, 5, 7`)**, Axis resolves first (`Axis 1 → Partisan 1 → Axis 2 → Partisan 2`). On **Even Rounds (`2, 4, 6, 8`)**, Partisans resolve first (`Partisan 1 → Axis 1 → Partisan 2 → Axis 2`), so neither side permanently owns the final action before Round End! Flip your next Order token and perform it:

#### Axis Orders (4)
1. **🚂 Rail Transit:** Move any number of Axis Garrisons along unbroken rail paths (even inside an Isolated pocket—or withdraw from Woods to an adjacent non-Partisan Town). Then deploy **+1 Garrison** from reserve to *Jesenice* or *Maribor* (if not Partisan-held).
2. **🔦 Sweep Woods:** Move 1–3 Garrisons from *any* Axis Town (even if Isolated) into an adjacent Wilderness. **Flip all hidden tokens face-up** (Decoys return to Partisan reserve; any *Fake Base* is permanently removed), and **immediately destroy any unguarded real Institution** (`0` Brigades present, inflicting `-2 Liberation`).
3. **⚔️ Assault:** Attack revealed Partisan units in 1 Wilderness or a contested Town (where Axis already is), OR pick an adjacent clear Axis Town and march 1–3 Garrisons (even if Isolated) to attack a Partisan-held Town **or a Wilderness containing revealed Partisans/Institutions**.
4. **🔧 Engineer & Fortify:** Spend up to **2 Engineering Points**: each point removes **1 Sabotage marker** adjacent to a supplied Axis Town (supply updates immediately!) **OR** places **1 Bunker** in a supplied Axis Town.

#### Partisan Orders (4)
1. **🌲 Muster & Slip:** Place up to **2 Round Discs** from reserve face-down into different Wilderness spaces (max 1 per space), **AND** move up to 2 Round Discs (`3` with *Base 20*) between Wilderness spaces that share an adjacent Town. *(Square Base Tiles never move!)*
2. **💥 Sabotage Rail:** Place up to **2 Sabotage markers** on unbroken Rail Segments from **2 different** Brigade-occupied Wildernesses (max 1 rail per forest; max **6 Sabotage markers** on the board at once; discs remain face-down!).
3. **⚡ Ambush:** Reveal up to 3 Brigades in a Wilderness to attack an adjacent **Town** OR Axis troops inside that **Wilderness** (or march 1 Brigade directly into an empty, undefended adjacent Town to liberate it without combat). Deal **1 surprise hit before dice roll**; after combat, if a Town is cleared of Axis units, 1 surviving Brigade occupies it. **Surviving ambushing Brigades stay revealed (face-up)** until Partisans spend *Regroup* or *Slip* them away!
4. **🪂 Regroup & Resupply:** Pick any Axis-free Wilderness: flip **all exposed Round Discs** in all Axis-free Wildernesses back face-down (discovered Square Bases stay revealed) **AND** recover 1 eliminated Brigade/Shock to Reserve *(or, if none are lost yet, drop 1 hidden Round Disc from Reserve into that Wilderness—or **Slip 1 Round Disc** if both Lost & Reserve are empty!)*.

### Phase C: End-of-Round Check & Cooldown
1. **Corridor Check:**
   * For each of the 2 Strategic Corridors (**Adriatic** & **Balkan**) that is **CUT**, **Reich Supply drops by `-1`** and **Liberation rises by `+1`**.
   * If **both** corridors are **OPEN**, Reich Supply holds steady in default *Attrition `6/6`* mode *(or regains `+1` up to max in Regen forks)*.
2. **Partisan Institutions & Towns:** If *Printing Press* is alive on the map, **Liberation `+1`**. If Partisans hold **1 or more Towns**, **Liberation `+1` total** (capped at `+1/round`).
3. **Cooldown Lock (Default: Slot #2 ❄️ Auto-Cooldown):** Whichever Order you placed in **Slot #2 ❄️** automatically rests in your **Cooldown Box** next round—forcing a real trade-off between taking the last word and keeping that Order available next round!

---

## 4. Ten-Second Combat (Zero Tables)

1. **Pre-Roll Hit (Ambush Only):** Partisans deal `1` automatic hit *before* rolling.
2. **Town & Bunker Cover:** Axis defending a Town ignores `1` hit (`2` hits with a *Bunker*), absorbing pre-roll hits first and rolled hits second.
3. **Roll Two 0–3 Dice:** `1–2 = 0`, `3–4 = 1`, `5 = 2`, `6 = 3` *(or two Root dice)*. **Attacker** deals the **higher** die; **Defender** deals the **lower** die—each capped by their surviving **Combat Strength** in the battle.
4. **Institutions:** Have `0` Strength and are destroyed if left exposed with Axis Garrisons after all Brigades in that Wilderness die/retreat—inflicting a **`-2 Liberation` morale shock** per destroyed Institution (`3/3` Institutions = instant Axis win!).

---

## 5. Victory Conditions

* **Partisan Instant Win:**
  * **Liberation Track** reaches `17`, **OR**
  * **Reich Supply** drops to `0`, **OR**
  * **Ljubljana** has zero unbroken rail links to *any* of the 4 Border Anchors at the end of a round.
* **Axis Win:**
  * Destroy all **3 Partisan Institutions**, **OR**
  * Survive to the end of **Round 8** with Reich Supply at `1+` and Liberation below `17`.
