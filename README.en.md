# Pinny

A React Native kanban board designed like a sticky-note wall: smooth card and column dragging on the UI thread, local-first data, and voice-created cards powered by the iPhone's own AI.

[Português](README.md) · **English**

[![CI](https://github.com/EnzoFelyx/Pinny/actions/workflows/ci.yml/badge.svg)](https://github.com/EnzoFelyx/Pinny/actions/workflows/ci.yml)
![Expo](https://img.shields.io/badge/Expo-58-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)
![Reanimated](https://img.shields.io/badge/Reanimated-4.7-001A72)
![SQLite](https://img.shields.io/badge/SQLite-Drizzle-003B57?logo=sqlite&logoColor=white)

> v1 is complete, with stages 0 to 15 of the [roadmap](todo.md) done, including a custom icon and splash screen. This is a portfolio project and **will not be released on the app stores**. It runs on **iOS only**: Android is out of scope for v1.

## Screenshots

| Home | Board | Card |
|:---:|:---:|:---:|
| <img src="docs/screenshots/inicio.png" width="220" alt="Home with board folders"> | <img src="docs/screenshots/quadro.png" width="220" alt="Kanban board with sticky-note cards"> | <img src="docs/screenshots/cartao.png" width="220" alt="Card details with labels, due date, and checklist"> |

| Calendar | Templates | Live Activity |
|:---:|:---:|:---:|
| <img src="docs/screenshots/agenda.png" width="220" alt="Calendar with the due dates of the month"> | <img src="docs/screenshots/modelos.png" width="220" alt="Ready-made board templates"> | <img src="docs/screenshots/live-activity.png" width="220" alt="Live Activity on the lock screen with the time left until the due date"> |

| Dragging across columns | From the lock screen to the card |
|:---:|:---:|
| <img src="docs/screenshots/arraste.gif" width="260" alt="Card being dragged from one column to another"> | <img src="docs/screenshots/live-activity.gif" width="260" alt="Tapping the Live Activity on the lock screen opens the card"> |

## About the Project

A Trello-style personal organizer with a friendly tone and a pastel palette. What sets it apart is how cards move: within a column, across columns, and in batches, as smoothly as a desktop kanban.

- **Boards in folders**, each folder with its own color and icon, pinning, and accent-insensitive search
- **Kanban board** with card dragging and column reordering by holding the header, multi-select to move, archive, or delete in bulk, filters, and search with highlighting
- **Full card**: description, colored labels, priority, due date with reminder, checklist with progress, and photos from the camera or gallery
- **Visual deadlines**: the sticky note changes when its due date is near or past
- **Calendar** with month and week views and optional sync with the iPhone calendar
- **Create cards by voice**: you speak and Apple Intelligence fills in title, description, date, and column; you always review before saving
- **Column automations**, such as checking the whole checklist when a card moves to "Done"
- **Live Activity** on the lock screen, with the time left until the nearest due date and the checklist progress; the Dynamic Island shows the time
- **Shake to undo and redo**, with a history of the last 20 actions
- **Board templates**, ready-made and custom
- **Settings with privacy**: turn reminders, calendar, and shake on or off, read the privacy policy, export your data as JSON (photos not included), and erase everything

Data stays on the device: no backend, no account, no analytics.

## Stack

| Technology | Version | Role in the project |
|------------|---------|---------------------|
| React Native | 0.88.1 | Application foundation |
| Expo (dev client) | ~58.1.2 | Platform and build, with custom native modules |
| Expo Router | ~58.0.35 | File-based routes, Native Tabs with Liquid Glass, and native iOS sheets |
| TypeScript | ~6.0.3 | Static typing, including the View/ViewModel contract |
| Reanimated + Worklets | 4.7.1 / 0.13.0 | Dragging, springs, and animations on the UI thread |
| Gesture Handler | ~3.3.0 | Hold, drag, and pull gestures |
| expo-sqlite + Drizzle ORM | ~58.0.18 / ^0.45.4 | Local database and migrations |
| Zod (drizzle-zod) | ^4.6.7 | Validation of what repositories read from the database, with schemas derived from the tables |
| NativeWind | 4.2.7 | Utility styling with Tailwind and centralized color tokens |
| expo-speech-recognition | ^58.2.0 | Speech transcription |
| Foundation Models (Swift) | iOS 26 | Apple's on-device AI, in a custom Expo module |
| WidgetKit + ActivityKit (Swift) | iOS 16.4+ | Live Activity, in an extension created by a config plugin |
| Jest + Testing Library | ~30.5.2 / ^14.1.0 | Tests for rules, repositories, ViewModels, and components |
| Maestro | — | End-to-end tests on the iOS simulator |

## Architecture

The app follows **MVVM**, with one folder per feature in `src/features/<feature>/`:

| Layer | Folder | Role |
|-------|--------|------|
| **Model** | `model/` | Types, repositories, services behind interfaces, and rules as pure functions, with no UI |
| **ViewModel** | `viewmodel/` | `useXxxViewModel` hook: screen state and intent-named actions; returns display-ready data |
| **View** | `view/` | Only renders what the ViewModel provides and forwards events |

## Technical Decisions

### Dragging on the UI thread

When held, the card is drawn as a "ghost" above the screen that follows the finger on both axes. The column under the finger, the drop slot, and edge auto-scrolling are computed on the UI thread. On release, the real card takes over from the same point and settles with a spring inside its own list, so the bounce follows the scroll. The target is 60fps with up to around 300 cards per board.

### Local-first, with the schema as the single source

The Drizzle tables are the single source of truth: Zod schemas and TypeScript types are derived from them, and repositories validate what they read with Zod. Folders, boards, columns, cards, and checklist items are ordered by decimal position: moving an item writes only that item, at the midpoint between its neighbors.

### On-device AI, with a fallback

The spoken card is built by Apple Intelligence through Foundation Models, in a native Swift module. Without Apple Intelligence, or on error, timeout, or a malformed response, a rule-based interpreter takes over. Nothing leaves the phone.

### Live Activity in custom Swift

The WidgetKit extension is written in SwiftUI, with no third-party library. A config plugin (`plugins/withLiveActivity.js`) creates the Xcode target on every prebuild, and a local Expo module talks to ActivityKit. The chosen card is the one with the nearest due date in the next 24 hours, and the countdown runs on its own in SwiftUI, without waking the app. A test checks that the Swift colors match the theme.

### Undo as data

The history is an immutable stack of up to 20 actions, each storing the operation that reverses it. Deleting a board, for example, can be undone from the snackbar or by shaking the phone, and everything returns with the same ids and positions.

### Loading without jumps

Screens that load data (Home, folder, board, Calendar, Templates, and Search) have skeletons. A single shimmer band crosses all the bars on the UI thread and stays still with Reduce Motion.

### Accessibility

Controls have VoiceOver labels and roles, drags have a gesture-free alternative, and dragging drops its tilt and spring with Reduce Motion. Text follows the system font size.

### Tests against real SQL

Repositories are tested on an in-memory SQLite with the real migrations, with no database mock. ViewModels run with `renderHook` on top of those repositories. One test checks the WCAG AA contrast of every theme color pair. The main flows (first launch, Settings, board and card, calendar, templates, search, populated database, and erase everything) run end to end on the simulator with [Maestro](mobile/Pinny/.maestro/README.md). CI runs lint, typecheck, and tests with coverage on every PR.

## Getting Started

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

## Project Structure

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

## Known Limits

- The Live Activity only starts with the app open (without a server, iOS doesn't allow starting it while closed) and stays active for up to 8 hours.
- The board isn't virtualized: boards with thousands of cards will be heavy.
- Voice and Apple Intelligence depend on the device.
- The "pull to delete" ring and the skeleton transition don't follow Reduce Motion yet.
- Screens (Views) have no unit tests; the Maestro flows cover them.

## Next Steps

Ideas for [after v1](docs/contexto/roadmap.md), with no date:

- **Mascot** that reacts to interactions
- **Dark theme** and custom colors, including per column
- **Board virtualization**
- **Home screen widget** with upcoming cards
- **Android**

## License

[MIT](LICENSE) © Enzo Felix

## Author

**Enzo Felix** — Mobile Developer

[GitHub](https://github.com/EnzoFelyx) · [LinkedIn](https://www.linkedin.com/in/enzofelyx/) · [enzofelyx@gmail.com](mailto:enzofelyx@gmail.com)
