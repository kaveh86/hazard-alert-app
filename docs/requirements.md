Hazard Alert App: Requirements
Problem and scope

Californians must use several apps and websites to follow hazards and to learn if a home is in a danger zone. This app puts live alerts and an address risk check for earthquakes, wildfires, floods, storms and tsunamis in one simple place.

Users:

Resident: lives in California and wants to know about hazards near home or near where they are now.
Home buyer or renter: looks at an address and wants to know its hazard risk before signing.

MVP scope (built in winter break):

California only. The welcome screen says “For now, this app only covers California.”
A home screen with hazard buttons (Earthquake, Storm, Tsunami, Flood, Fire, All) and a red danger banner when something severe is near the user.
Live alerts from USGS (earthquakes) and NWS (flood, storm, fire weather, tsunami), as a list and a map with on/off buttons per hazard.
An address check with a 0 to 10 score for each hazard: earthquake fault, fire, flood, tsunami.
Compare two addresses side by side.
Up to 5 saved places, stored on the phone.
Alerts and notifications only while the app is open.
Guest use only: no login.

Later (not in the MVP): notifications when the app is closed (needs a small server), login and accounts, Spanish, Chinese and Persian, a desktop web version, other states, landslide and liquefaction zones.

Out of scope: the app is not an official warning system and never looks like one. It gives no insurance or legal advice. It shows no single overall risk score, on purpose, because an average can hide one high risk.

Functional requirements

Each requirement has an ID, so user stories, Issues and tests can point to it.

ID	The system shall...
FR-1	Show hazard buttons on the home screen: Earthquake, Storm, Tsunami, Flood, Fire and All. All is selected by default. Tapping a button lists recent events of that type, newest first; earthquakes show magnitude, place, time and distance from the user.
FR-2	Show active NWS alerts for California (flood, storm, fire weather, tsunami and others), with type, severity, area and end time.
FR-3	Show a map centered on the user (all of California if location is off). On/off buttons along the top, one per hazard; earthquakes, active warnings and flood zones are on by default, and the app remembers the user’s last choices. A time range (last week, month, year, 5 years, 10 years) applies to earthquakes and past wildfires. Flood zones are a fixed layer; weather alerts show active ones only.
FR-4	Offer a distance setting in Settings. The default is all of California; the user can type a number, such as 50 km, and then the list and map show only hazards within that distance. The map itself has no distance control.
FR-5	Open a detail screen for one alert or earthquake, with a link to the official source. The source and the “not an official warning system” note sit in small print at the bottom.
FR-6	Let the user type a California address and turn it into a map point. If the address is outside California or cannot be found, show “No results. For now, this app only covers California.”
FR-7	Show the address on a map with nearby hazard zones, and a report with a 0 to 10 score for each hazard: earthquake fault, fire, flood, tsunami. Each score has one plain line on what it means and the official zone details in small print, for example “FEMA zone AE”. An address outside the tsunami area scores 0 with the line “Not in a tsunami area.” No overall score. The report says the scores come from the app’s own formula, built on official zone data.
FR-8	Name the data source and its date for each zone result.
FR-9	Let the user save up to 5 places, stored on the phone only, and see alerts for each.
FR-10	Send a short notification while the app is open, only after the user allows notifications: the hazard and one line, such as “M5.2 earthquake, 12 km from you,” labeled with its source. Notifications never look like official emergency alerts. Notifications when the app is closed come later, with a small server that gets only a rough area such as the city.
FR-11	Let the user change notification settings: a master on/off switch, one switch per hazard, a minimum earthquake magnitude, and a weather severity level (for example warnings only, not advisories).
FR-12	When a data source fails, show a banner that names it and its last update, such as “Earthquake data unavailable, last updated 10:42,” and keep showing the last data that loaded, marked “Last updated ...”.
FR-13	Show a red danger banner at the top of the first screen, with no tap needed, when a severe hazard (such as a warning or a strong earthquake) is within a fixed nearby distance of the user, for example 50 km. Tapping it opens the details.
FR-14	Ask for location permission with a short reason. If the user says no, the app still works for all of California and for address checks, and explains that the danger banner needs location.
FR-15	Let a home buyer compare two addresses side by side, with the 0 to 10 score for each hazard.
Non-functional requirements

These say how well the app must work. Each one is measurable, so we can test it.

ID	Area	Requirement
NFR-1	Speed	The alert list loads in 3 seconds at most on a normal phone connection. This is a worst-case limit, not a target.
NFR-2	Speed	An address check returns in 5 seconds at most. This is a worst-case limit, not a target.
NFR-3	Freshness	Alerts refresh at least every 2 minutes while the app is open, and NWS is never called more than once every 30 seconds.
NFR-4	Ease of use	A first-time user can run an address check within 3 taps from the home screen, without help. We check this with a hallway test: one new person tries it while we watch.
NFR-5	Accessibility	Text supports the phone’s large font setting; color is never the only sign of danger level.
NFR-6	Privacy	The user’s location and saved places stay on the phone; no account is needed. A later notification server gets only a rough area, never the exact address.
NFR-7	Security	No API keys or secrets are stored in the repo.
NFR-8	Reliability	If one data source fails, the others still show, and a banner tells the user which source is down and when it last updated.
NFR-9	Platforms	Phones first: current iPhone and Android versions through Expo. A desktop web version comes later.
NFR-10	Quality	Automated tests cover the main logic, and CI passes before every merge.
NFR-11	Honesty and clean design	Notifications show only the hazard and one short line. The source and the “not an official warning system” note appear in small print at the bottom of each detail and report screen.
NFR-12	Performance	The map loads only the layers that are turned on and caps the number of points shown (for example 500), so it stays smooth.
NFR-13	Languages	All user-facing text lives in language files from day one, so Spanish, Chinese and Persian can be added later. The layout can flip for right-to-left languages such as Persian.
User stories

Each story becomes one GitHub Issue. The acceptance criteria use Given / When / Then, so each one turns into a test case.

US-1 Hazard buttons and recent events (FR-1, FR-5). As a resident, I want to pick a hazard on the home screen and see what just happened, so that I know about recent events near me.
Given location is allowed, when I open the app, then I see the buttons Earthquake, Storm, Tsunami, Flood, Fire and All, with All selected and recent events newest first.
When I tap Earthquake, then only earthquakes show, each with magnitude, place, time and distance.
When I tap an event, then I see its details and a link to the official source, with the source note in small print at the bottom.
US-2 Active warnings (FR-2, FR-5). As a resident, I want to see active weather and tsunami warnings for my area, so that I can act in time.
Given NWS has active alerts for my point, when I open the alerts, then each alert shows type, severity, area and end time.
Given there are no alerts, then I see “No active alerts for your area” and the time of the last check.
US-3 Hazard map (FR-3, NFR-12). As a resident, I want all hazards on one map that I can switch on and off, so that I see only what matters to me.
When I open the map, then it centers on me, and earthquakes, active warnings and flood zones are on.
When I tap a hazard button at the top, then that layer turns on or off; when I reopen the app, my last choices are still set.
When I pick “Last 5 years”, then earthquakes (and past wildfires) from that range show; weather alerts show active ones only.
Given location is off, then the map shows all of California.
US-4 Distance setting (FR-4). As a resident, I want to limit hazards to a distance I choose, so that I am not shown far-away events.
Given the default setting, then I see hazards in all of California.
When I type 50 km in Settings, then the list and map show only hazards within 50 km.
US-5 Address check with scores (FR-6, FR-7, FR-8). As a home buyer, I want to type an address and see its hazard scores, so that I can decide before I buy or rent.
Given a valid California address, when I tap Check, then I see the address on a map and four 0 to 10 scores (earthquake fault, fire, flood, tsunami), each with one plain line, the official zone details in small print, and the source and date.
Given an address far from the coast, then the tsunami score is 0 with “Not in a tsunami area.”
There is no overall score.
Given an address outside California or one that cannot be found, then I see “No results. For now, this app only covers California.”
US-6 Saved places (FR-9). As a resident, I want to save home and work, so that I can check them quickly.
When I save a place, then it is stored on my phone and appears in My Places after I close and reopen the app.
I cannot save more than 5 places, and I see why.
US-7 Alerts while the app is open (FR-10). As a resident, I want a short notification for strong nearby events while I use the app, so that I notice them right away.
Given I allowed notifications and the app is open, when an earthquake of magnitude 4.5 or more happens within 100 km of me or a saved place, then I get one short notification, such as “M5.2 earthquake, 12 km from you,” labeled with its source.
The notification never looks like an official emergency alert.
US-8 Notification settings (FR-11). As a resident, I want to choose which alerts notify me, so that I am not bothered by things I don’t care about.
When I turn off Storm, then storm alerts no longer notify me.
When I change the minimum magnitude to 5.0, then smaller earthquakes no longer notify me.
US-9 Offline and errors (FR-12, NFR-8). As a user, I want the app to keep working when a source is down, so that I still see what is available.
Given the USGS feed fails, then NWS alerts still show, a banner says “Earthquake data unavailable, last updated 10:42,” and the earthquake list shows the last saved data marked “Last updated ...”.
US-10 Developer setup (NFR-7, NFR-10). As a developer or reviewer, I want to run the project from the README in a few steps, so that I can check the work.
Given a fresh clone, when I follow the README, then the app and backend start and all tests pass.
US-11 Danger banner and location (FR-13, FR-14). As a resident, I want to see serious danger near me as soon as I open the app, so that I don’t miss it.
Given location is allowed and a warning or strong earthquake is within the nearby distance, when I open the app, then a red banner shows at the top without any tap, and tapping it opens the details.
Given location is off, then no banner shows, and the app explains that the banner needs location.
US-12 Compare two addresses (FR-15). As a home buyer, I want to compare two addresses, so that I can choose the safer home.
When I enter two California addresses, then I see their four hazard scores side by side.
Backlog

The MVP is the seven Must stories, 26 points. Should and Could stories come if time allows. Sizes are story points (1 = a few hours, 5 = about two days for a learner).

Story	Priority	Size	Sprint
US-10 Developer setup	Must	2	Sprint 0
US-1 Hazard buttons and recent events	Must	3	Sprint 1
US-2 Active warnings	Must	3	Sprint 1
US-3 Hazard map	Must	5	Sprint 1
US-5 Address check with scores	Must	8	Sprint 2
US-11 Danger banner and location	Must	3	Sprint 2
US-9 Offline and errors	Must	2	Sprint 2
US-4 Distance setting	Should	2	Sprint 3
US-6 Saved places	Should	2	Sprint 3
US-7 Alerts while the app is open	Should	3	Sprint 3
US-12 Compare two addresses	Should	3	Sprint 3
US-8 Notification settings	Could	2	Sprint 3
Past wildfire areas on the map timeline	Could	3	Sprint 3
Notifications when the app is closed (small server)	Won't (this time)	5	Later
Login and accounts	Won't (this time)	5	Later
Spanish, Chinese and Persian	Won't (this time)	5	Later
Desktop web version, other states	Won't (this time)	8	Later

The total is 26 points for the MVP, 36 with Should, and 41 with Could. If Sprint 3 runs short, the Could stories move to winter quarter. The past wildfire layer needs a data source that we still have to check, most likely CAL FIRE.
