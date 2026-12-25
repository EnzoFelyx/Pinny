# Pinny

A React Native kanban board for iPhone, with smooth dragging, data that stays on the device, and cards created by voice with Apple's AI.

[Português](README.md) · **English**

**[Try the app in your browser](https://enzofelyx-dev.vercel.app/demos/pinny)** · [Wide-screen board](https://enzofelyx-dev.vercel.app/demos/kanban) · [Case study](https://enzofelyx-dev.vercel.app/apps/pinny)

[![CI](https://github.com/EnzoFelyx/Pinny/actions/workflows/ci.yml/badge.svg)](https://github.com/EnzoFelyx/Pinny/actions/workflows/ci.yml)
![React Native](https://img.shields.io/badge/React_Native-20232A?logo=react&logoColor=61DAFB)
![Expo](https://img.shields.io/badge/Expo-000020?logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Swift](https://img.shields.io/badge/Swift-F05138?logo=swift&logoColor=white)

| Dragging across columns | From the lock screen to the card |
|:---:|:---:|
| <img src="docs/screenshots/arraste.gif" width="260" alt="Card being dragged from one column to another"> | <img src="docs/screenshots/live-activity.gif" width="260" alt="Tapping the Live Activity on the lock screen opens the card"> |

> **Status:** v1 is complete, for iOS only. This is a portfolio project and won't be released on the app stores. The browser version is a demo, in Portuguese: it has no voice, reminders, iPhone calendar, or Live Activity.

## What it does

- **Smooth dragging:** cards change position and column, one by one or in batches, and columns move too.
- **Cards by voice:** you speak, and the iPhone's AI fills in the title, description, date, and column. Nothing is saved until you confirm.
- **Visible deadlines:** the sticky note changes when its due date is near or past, and a Live Activity shows the time left on the lock screen.
- **Calendar:** month and week views, with reminders and optional sync to the iPhone calendar.
- **Shake to undo:** a history of the last 20 actions, with undo and redo.
- **Automations and templates:** rules per column, such as completing the checklist when a card is done, and ready-made boards.
- **Privacy:** no account, server, or analytics. You can export your data as JSON (photos not included) and erase everything.

| Home | Card | Calendar | Templates |
|:---:|:---:|:---:|:---:|
| <img src="docs/screenshots/inicio.png" width="180" alt="Home with board folders"> | <img src="docs/screenshots/cartao.png" width="180" alt="Card details with labels, due date, and checklist"> | <img src="docs/screenshots/agenda.png" width="180" alt="Calendar with the due dates of the month"> | <img src="docs/screenshots/modelos.png" width="180" alt="Ready-made board templates"> |

## Technical decisions

### The whole drag on the UI thread

When you hold a card, a copy of it follows your finger above the screen. The column, the drop slot, and edge scrolling are computed on the UI thread, and React only receives the final result. The target is 60 fps with up to around 300 cards per board.

**The trade-off:** in the first version, the copy flew to its destination and got stuck if the board scrolled on the way. Now, on release, the real card takes over from the same point.

### Selection without redrawing 400 cards

On a test board with 400 cards, entering selection mode froze the app. The selected cards moved to the UI thread, and each card changes its look without going through React.

**The trade-off:** this relies on the React Compiler, which stops optimizing a file without warning. `npm run compiler:check` points out where that happens.

### On-device AI, with a plan B

A custom Swift module uses Apple's model (Foundation Models), and the answer is validated with Zod. Without Apple Intelligence, or on an error or delay, a rule-based interpreter builds the card. Nothing leaves the phone.

**The trade-off:** the model is small and got date math wrong. So it receives a ready-made calendar, and the title only accepts words that were spoken.

### Moving writes a single item

Order uses decimal positions: the moved item gets the midpoint between its neighbors. The Drizzle tables are the single source, and types and validations come from them.

**The trade-off:** numbering 1, 2, 3 would be simpler, but every move would rewrite the list. The cost is renumbering when the gap between two neighbors gets too small.

### Live Activity in Swift, with no library

The extension is written in SwiftUI, and a config plugin recreates it in Xcode on every prebuild. The countdown runs on its own, without waking the app.

**The trade-off:** with no server, it only starts while the app is open and stays active for up to 8 hours. In return, the app still needs no backend.

The other decisions, with dates and reasons, are in [docs/decisoes/](docs/decisoes) (in Portuguese).

## Quality

- **Over 800 tests** for rules, repositories, ViewModels, and components. Repositories run on a real in-memory SQLite with the app's migrations, with no database mock.
- **End to end:** 11 flows on the iOS simulator with [Maestro](mobile/Pinny/.maestro/README.md), from first launch to erasing everything.
- **CI on every PR:** lint, types, and tests with coverage.
- **Accessibility:** VoiceOver labels, a gesture-free alternative to dragging, and a test that checks the WCAG AA contrast of the theme colors.

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/en/) 22 (version in `mobile/Pinny/.nvmrc`)
- [Xcode](https://developer.apple.com/xcode/) with a simulator or an iPhone (macOS only)
- For voice creation with AI: an iPhone on iOS 26 with Apple Intelligence turned on (without it, the app uses the rule-based interpreter)

The project uses a dev client, not Expo Go.

### Installation

```bash
git clone https://github.com/EnzoFelyx/Pinny.git
cd Pinny/mobile/Pinny
npm ci
```

### Running

```bash
npm run ios            # build the native project and run on iOS
npm start              # development server (with the app already installed)
npm test               # tests
npm run test:coverage  # tests with coverage
npm run lint           # lint
npm run typecheck      # type check
maestro test .maestro  # end to end (erases the app data on the simulator)
```

## Stack and structure

| Technology | Role in the project |
|---|---|
| React Native, Expo (dev client), and TypeScript | App foundation, with custom native modules |
| Expo Router | File-based routes, native iOS tabs and sheets |
| Reanimated and Gesture Handler | Dragging, springs, and animations on the UI thread |
| expo-sqlite, Drizzle ORM, and Zod | Local database, migrations, and validation of what is read |
| NativeWind | Styling with centralized color tokens |
| Swift: Foundation Models, WidgetKit, and ActivityKit | On-device AI and Live Activity |
| Jest, Testing Library, and Maestro | Unit, component, and end-to-end tests |

The app follows **MVVM**, with one folder per feature: the View only renders, the ViewModel returns display-ready data, and the Model holds the rules, with no UI.

```
mobile/Pinny/
├── src/
│   ├── app/          # Expo Router routes: tabs, screens, and native sheets
│   ├── features/     # One folder per feature, each with model/, viewmodel/, and view/
│   │                 # board, card, folders, templates, calendar, calendarSync, voice,
│   │                 # automations, history, reminders, settings, liveActivity, feedback
│   ├── components/   # Shared components: Card, Column, glass buttons, Skeleton…
│   ├── db/           # Drizzle schema, client, and migrations
│   ├── theme/        # Colors, typography, and motion tokens
│   ├── i18n/         # UI copy in pt-BR
│   ├── hooks/        # Shared hooks
│   ├── utils/        # Pure functions (decimal position, text, dates)
│   └── test/         # Factories, test database, and native mocks
├── modules/
│   ├── apple-intelligence/  # Swift Expo module using Foundation Models
│   ├── live-activity/       # Expo module (ActivityKit) and WidgetKit extension in Swift
│   └── shake-to-undo/       # Swift Expo module for the shake gesture
├── plugins/          # Config plugins (tab bar icons and the Live Activity extension)
└── .maestro/         # End-to-end flows
```

Product context lives in [CLAUDE.md](CLAUDE.md), decisions by topic in [docs/decisoes/](docs/decisoes), code rules in [REGRAS.md](REGRAS.md), and the change history in [CHANGELOG.md](CHANGELOG.md) (all in Portuguese).

## Known limits

- The board isn't virtualized: with thousands of cards, it will be slow.
- Voice and Apple Intelligence depend on the device.
- The "pull to delete" ring and the skeleton transition don't follow Reduce Motion yet.
- Screens (Views) have no unit tests; the Maestro flows cover them.
- Dark theme, Android, and a home screen widget were left [out of v1](docs/contexto/roadmap.md).

## Next steps

These are long-term goals: this is a demo project, and this is where I would take it.

- **A board that plans with you:** the on-device AI looks at due dates and delays, suggests a plan for the week, and you just drag whatever you want to change.
- **From the wall to the app:** take a photo of a sticky-note wall and see each note become a card, already in the right column.
- **A shared board:** family or friends on the same board, live.

## License

[MIT](LICENSE) © Enzo Felix

## Author

**Enzo Felix**, software engineer focused on AI

[Portfolio](https://enzofelyx-dev.vercel.app) · [GitHub](https://github.com/EnzoFelyx) · [LinkedIn](https://www.linkedin.com/in/enzofelyx/) · [enzofelyx@gmail.com](mailto:enzofelyx@gmail.com)
