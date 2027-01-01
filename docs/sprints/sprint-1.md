# Sprint 1: Alerts

**Dates:** Dec 23, 2026 to Jan 1, 2027 (planned: Dec 23 to 26)

**Goal:** Show recent earthquakes and active weather warnings near the user, in a list and on a map.

## What got done

| Story                   | What was built                                                                                   | Pull request |
| ------------------------| -------------------------------------------------------------------------------------------------| ------------ |
| US-10 Backend setup     | FastAPI backend with a `/health` check, run steps in the README                                  |     #13      |
| US-1 Recent earthquakes | USGS feed, `/events` endpoint, Home list and event detail screen                                 |     #14      |
| US-2 Active warnings    | NWS alerts for the user's location, alert rows and alert detail screen                           |     #15      |
| US-3 Hazard map         | Hazard badges, layer buttons that are remembered, "Last 5 years" quakes (M 4+), FEMA flood zones |     #16      |

Also added: GitHub Actions runs the backend tests on every pull request (#17).

**Tests:** 21 backend tests with pytest, all passing. They use fake USGS, NWS and FEMA answers, so they run fast and never depend on those services.

## Sprint review

All four stories are done and their acceptance criteria are met on a real iPhone. One part of US-3 is left for later: past wildfire areas in the "Last 5 years" view. It is a Could item in the backlog and moves to Sprint 3.

## Retrospective

**What went well**
- Working in small steps, and testing each one on the phone right away, caught problems early.
- Fake data in the tests made them fast and reliable.
- Real data helped: a real Flood Watch and real flood zones near my home showed the app works.

**What was hard**
- The sprint ran six days longer than planned. The holidays and several rounds of map design took more time than I expected.
- A few setup mistakes cost time: running commands from the wrong folder, and pytest not finding the app until I added `pytest.ini`.

**What I will change in Sprint 2**
- Plan fewer stories per sprint, and split the biggest story (US-5) into smaller steps.
- Keep CI green on every pull request, now that it runs by itself.
