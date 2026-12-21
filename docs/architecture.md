# Hazard Alert App: Architecture

This document describes how the app is built: its parts, how data moves between them, and where each requirement is handled. Requirement IDs (FR, NFR) point to [requirements.md](requirements.md). Key choices are explained in the decision records in [adr/](adr/).

## Overview

The system has three parts:

1. **Mobile app** (`mobile/`): the screens the user sees. Built with React Native and Expo, for iPhone and Android.
2. **Backend** (`backend/`): a small Python service built with FastAPI. It collects data from public sources, combines it, computes the address scores and caches results.
3. **Public data sources:** official government feeds and maps. The app never calls them directly.

```
┌──────────────────────┐
│      Mobile app      │  React Native + Expo
│  screens, map,       │  saved places and settings
│  saved places        │  stay on the phone
└──────────┬───────────┘
           │ HTTPS, JSON
┌──────────▼───────────┐
│       Backend        │  Python + FastAPI
│  combines data,      │
│  computes scores,    │
│  caches results      │
└──────────┬───────────┘
           │ HTTPS
┌──────────▼──────────────────────────────┐
│          Public data sources            │
│  USGS             earthquakes           │
│  NWS              weather and tsunami   │
│                   alerts                │
│  FEMA             flood zones           │
│  CA Geological    fault zones,          │
│  Survey           tsunami hazard areas  │
│  CAL FIRE         fire hazard zones     │
│  US Census        address geocoding     │
└─────────────────────────────────────────┘
```

## Why a backend

- **One place for the scoring logic.** The 0 to 10 scores (FR-7) are computed once, on the server, so the formula can change without a new app release.
- **Respecting data source limits.** The backend calls NWS at most once every 30 seconds for all users and shares the result (NFR-3).
- **No secrets in the app.** Any API key lives on the server as an environment variable, never in the repo or the app (NFR-7).
- **Smaller downloads.** Zone maps are large. The backend checks a point against them and sends back only the result.

## Mobile app

**Responsibilities**

- Show the screens described in [design.md](design.md).
- Ask for location permission and read the phone's position (FR-14).
- Store saved places and settings on the phone only (FR-9, NFR-6).
- Refresh data at least every 2 minutes while open (NFR-3).
- Show the danger banner and in-app notifications (FR-10, FR-13).
- Keep showing the last loaded data when the backend or a source is down (FR-12).

**Main pieces**

| Folder | Contents |
| --- | --- |
| `mobile/src/app/` | Screens and navigation (Expo Router) |
| `mobile/src/components/` | Reusable parts: cards, hazard buttons, score rows |
| `mobile/src/api/` | Calls to the backend |
| `mobile/src/storage/` | Saved places and settings on the phone |
| `mobile/src/i18n/` | Language files for all user-facing text (NFR-13) |

## Backend

**Endpoints (first version)**

| Method and path | Returns | Requirements |
| --- | --- | --- |
| `GET /events?lat=&lon=&radius_km=&type=&since=` | Recent earthquakes and other events, newest first, with distance | FR-1, FR-4 |
| `GET /alerts?lat=&lon=` | Active NWS alerts for a point | FR-2 |
| `GET /layers/{name}?bbox=` | Map layer data (earthquakes, warnings, flood zones) for the visible area | FR-3, NFR-12 |
| `GET /check?address=` | Map point and four hazard scores, each with a plain line, zone details, source and date | FR-6, FR-7, FR-8 |
| `GET /status` | Health and last update time of each data source | FR-12, NFR-8 |

Compare (FR-15) calls `/check` twice; it needs no endpoint of its own.

**Main pieces**

| Folder | Contents |
| --- | --- |
| `backend/app/main.py` | FastAPI app and routes |
| `backend/app/sources/` | One module per data source (USGS, NWS, FEMA, CGS, CAL FIRE, Census) |
| `backend/app/scoring/` | Score formula per hazard |
| `backend/app/cache.py` | In-memory cache with a time limit per source |
| `backend/tests/` | Automated tests (NFR-10) |

**Data flow for an address check**

1. The app sends the typed address to `GET /check`.
2. The backend turns it into a point with the Census geocoder. If it is outside California or not found, it returns "no results" (FR-6).
3. For each hazard, the backend checks the point against that hazard's zone map.
4. The scoring module turns each result into a 0 to 10 score with one plain line.
5. The backend returns the four scores with zone details, sources and dates (FR-8).

**Data flow for alerts**

1. The app asks `GET /alerts` and `GET /events` every 2 minutes while open.
2. The backend answers from its cache if the data is fresh enough, and otherwise calls the source first.
3. If a source fails, the backend returns the last good data with its time, and marks the source as down in `/status` (FR-12, NFR-8).

## Privacy

- The exact location is sent to the backend only for a single request and is not stored or logged.
- Saved places and settings never leave the phone (NFR-6).
- No accounts and no login in the first version.

## Repository layout

```
hazard-alert-app/
├── mobile/        Expo app
├── backend/       FastAPI service
├── docs/
│   ├── requirements.md
│   ├── design.md
│   ├── architecture.md
│   └── adr/       decision records
├── .gitignore
└── LICENSE
```

## Open decisions

- Where to host the backend (a free tier is preferred).
- The scoring formula for each hazard, to be recorded in its own ADR.
- Whether zone maps are queried live from the official map services or downloaded and stored with the backend.
