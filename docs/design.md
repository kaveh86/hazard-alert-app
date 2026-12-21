# Hazard Alert App: UI Design

This document describes the screens, navigation, wireframes and visual style of the app. It builds on [requirements.md](requirements.md); requirement and story IDs (FR, NFR, US) point back to it.

## Design goals

* **Minimal and calm.** The app follows Apple's Human Interface Guidelines: lots of white space, few elements per screen, and familiar system parts. People often open a safety app when they are stressed, so every screen must be readable at a glance.
* **Red means danger, and only danger.** Red is reserved for the danger banner and severe warnings, so it always stands out.
* **Never color alone.** Every level is also shown as a number or a word (NFR-5).
* **Honest.** The source and the "Not an official warning system" note appear in small print on every detail and report screen (NFR-11).
* **Fast to use.** An address check is reachable within 3 taps from Home (NFR-4).

## Platforms

Phones first: iPhone and Android from one Expo codebase (NFR-9). A web version comes later. The same design is used on both platforms; the system font switches to the platform's own font automatically.

## Navigation

The app has five tabs in a bottom tab bar and three detail screens that open from them with a Back button.

**Tabs**

|Tab|Purpose|Stories|
|-|-|-|
|Home|Danger banner, hazard buttons, recent events|US-1, US-2, US-11|
|Map|Hazard layers with on/off buttons and a time range|US-3|
|Check|Address check, and the entry to Compare|US-5, US-12|
|My Places|Up to 5 saved places|US-6|
|Settings|Distance and notification settings|US-4, US-8|

**Detail screens**

|Screen|Opens from|Stories|
|-|-|-|
|Event detail|Home list, Map, danger banner|US-1, US-2, US-11|
|Address report|Check, My Places|US-5, US-6|
|Compare|Check|US-12|

```
Home ──────► Event detail
Map ───────► Event detail
Check ─────► Address report
      └────► Compare
My Places ─► Address report
Settings
```

## Wireframes

Wireframes show layout only. Colors and final spacing are defined in the Visual style section. Layouts may change during implementation; changes are recorded in this document.

### Home

```
┌─────────────────────────────┐
│ ⚠ M5.2 earthquake, 12 km    │ ← red banner, only when needed
├─────────────────────────────┤
│ Home                        │ ← large title
│ Aliso Viejo, CA             │
│                             │
│ \[All] \[Quake] \[Fire] \[Flood]│ ← hazard buttons, scroll sideways
│ \[Storm] \[Tsunami]           │
│                             │
│ Recent                      │
│ ┌─────────────────────────┐ │
│ │ M3.1 · 8 km · 2h ago   ›│ │ ← one card per event
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ Flood watch · until 6PM›│ │
│ └─────────────────────────┘ │
├─────────────────────────────┤
│ Home  Map  Check  Places  ⚙ │ ← tab bar
└─────────────────────────────┘
```

* The danger banner appears without any tap when a severe hazard is nearby (FR-13). Tapping it opens Event detail.
* "All" is selected by default (FR-1).

### Map

```
┌─────────────────────────────┐
│ (Quake✓)(Warnings✓)(Flood✓) │ ← layer buttons, scroll sideways
│ (Fire)(Storm)(Tsunami)      │
│                             │
│        ·      ●             │
│    ●       ◉ you            │ ← full-screen map
│        ░░░░                 │ ← flood zone, light shading
│           ●                 │
│                             │
│              ┌────────────┐ │
│              │ Last month ▾│ │ ← time range
│              └────────────┘ │
├─────────────────────────────┤
│ Home  Map  Check  Places  ⚙ │
└─────────────────────────────┘
```

* No title bar; the map fills the screen.
* Layer buttons are rounded pills floating on the map. A filled pill means the layer is on. Earthquakes, warnings and flood zones are on by default, and the last choices are remembered (FR-3).
* Tapping a point slides up a small card with the event; tapping the card opens Event detail.

### Check

```
┌─────────────────────────────┐
│ Check                       │
│                             │
│ ┌─────────────────────────┐ │
│ │ 🔍 Enter a CA address   │ │ ← search box
│ └─────────────────────────┘ │
│ \[ Check ]                   │
│                             │
│ Compare two addresses     › │ ← opens Compare
│                             │
│ Recent checks               │
│ 123 Main St, Irvine       › │
│ 45 Oak Ave, Laguna Beach  › │
├─────────────────────────────┤
│ Home  Map  Check  Places  ⚙ │
└─────────────────────────────┘
```

### Address report

```
┌─────────────────────────────┐
│ ‹ Back                      │
│ 123 Main St, Irvine         │
│ ┌─────────────────────────┐ │
│ │      small map          │ │
│ └─────────────────────────┘ │
│ Earthquake fault   7 / 10   │
│ Near the Newport-Inglewood  │ ← one plain line
│ fault.                      │
│ ─────────────────────────── │
│ Fire               2 / 10   │
│ Flood              4 / 10   │
│ Tsunami            0 / 10   │
│ Not in a tsunami area.      │
│                             │
│ Source: USGS, FEMA, CAL FIRE│ ← small print
│ Not an official warning     │
│ system.  \[ Save place ]     │
└─────────────────────────────┘
```

* Each score has a short colored bar with the number beside it.
* Official zone details (for example "FEMA zone AE") and the data date sit in small print under each score (FR-7, FR-8).
* There is no overall score.

### My Places

```
┌─────────────────────────────┐
│ My Places              Edit │
│                             │
│ ┌─────────────────────────┐ │
│ │ 🏠 Home                 │ │
│ │ Aliso Viejo · No alerts›│ │
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ 💼 Work                 │ │
│ │ Irvine · 1 alert      › │ │ ← opens its Address report
│ └─────────────────────────┘ │
│                             │
│ + Add a place      (2 of 5) │ ← shows the limit
├─────────────────────────────┤
│ Home  Map  Check  Places  ⚙ │
└─────────────────────────────┘
```

### Settings

```
┌─────────────────────────────┐
│ Settings                    │
│                             │
│ DISTANCE                    │
│ Show hazards within  All CA›│
│                             │
│ NOTIFICATIONS               │
│ Notifications          \[●  ]│ ← master switch
│ Earthquake             \[●  ]│
│ Min. magnitude         4.5 ›│
│ Fire                   \[●  ]│
│ Flood                  \[●  ]│
│ Storm                  \[  ○]│
│ Tsunami                \[●  ]│
│ Weather level   Warnings  › │
│                             │
│ ABOUT                       │
│ Data sources              › │
│ Not an official warning     │
│ system.                     │
└─────────────────────────────┘
```

Settings follows the layout of the iPhone Settings app: gray section labels and standard switches.

### Event detail

```
┌─────────────────────────────┐
│ ‹ Back                      │
│ M5.2 Earthquake             │
│ 12 km SW of Lake Elsinore   │
│ Today, 3:42 PM · 12 km away │
│ ┌─────────────────────────┐ │
│ │      small map          │ │
│ └─────────────────────────┘ │
│ Depth            9.8 km     │
│ Magnitude        5.2        │
│                             │
│ View on USGS              › │ ← official source link
│                             │
│ Source: USGS, updated 3:45  │ ← small print
│ Not an official warning     │
│ system.                     │
└─────────────────────────────┘
```

For a weather alert, the rows show type, severity, area and end time (FR-2).

### Compare

```
┌─────────────────────────────┐
│ ‹ Back      Compare         │
│                             │
│              Irvine  Laguna │
│ Earthquake    7/10    5/10  │
│ Fire          2/10    8/10  │ ← higher score in bold
│ Flood         4/10    3/10  │
│ Tsunami       0/10    6/10  │
│                             │
│ No overall score, on        │
│ purpose: one average can    │
│ hide a high risk.           │
│                             │
│ Source: USGS, FEMA, CAL FIRE│
│ Not an official warning     │
│ system.                     │
└─────────────────────────────┘
```

## Visual style

### Typography

The platform system font (San Francisco on iOS, Roboto on Android). Sizes follow the iOS defaults and scale with the phone's text-size setting (NFR-5).

|Use|Size|Weight|
|-|-|-|
|Large title|34|Bold|
|Heading|17|Semibold|
|Body|17|Regular|
|Second line|15|Regular|
|Small print|13|Regular|

### Colors

Apple system colors, with matching dark-mode versions.

|Role|Light|Use|
|-|-|-|
|Background|#FFFFFF|Screens|
|Grouped background|#F2F2F7|Behind cards and settings lists|
|Text|#000000|Main text|
|Secondary text|#8E8E93|Second lines, small print|
|Accent|#007AFF|Buttons, links, selected tab|
|Danger|#FF3B30|Danger banner and severe warnings only|

**Hazard colors** (map points, layer buttons, icons):

|Hazard|Color|
|-|-|
|Earthquake|#A2845E (brown)|
|Fire|#FF9500 (orange)|
|Flood|#007AFF (blue)|
|Storm|#5856D6 (purple)|
|Tsunami|#30B0C7 (teal)|

### Icons

Ionicons (included with Expo), outline style, to match the thin line icons of iOS.

### Dark mode

The app follows the phone's appearance setting and uses the dark versions of the system colors.

## Open design decisions

* Final app name (current working name: Hazard Alert App).
* Scoring formula for the 0 to 10 hazard scores, to be documented separately.

