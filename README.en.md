# Pinny

A React Native kanban board designed like a sticky-note wall: smooth card and column dragging on the UI thread, local-first data, and voice-created cards powered by the iPhone's own AI.

[Português](README.md) · **English**

[![CI](https://github.com/EnzoFelyx/Pinny/actions/workflows/ci.yml/badge.svg)](https://github.com/EnzoFelyx/Pinny/actions/workflows/ci.yml)
![Expo](https://img.shields.io/badge/Expo-58-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)
![Reanimated](https://img.shields.io/badge/Reanimated-4.7-001A72)
![SQLite](https://img.shields.io/badge/SQLite-Drizzle-003B57?logo=sqlite&logoColor=white)

> 🚧 Work in progress. Stages 0 to 11 of the [roadmap](todo.md) are done; Settings, Widgets/Live Activities, and release are next.

<!-- Prints: descomentar quando as imagens estiverem em docs/screenshots/
## Screenshots

| Home | Board | Dragging | Card | Voice AI |
|:---:|:---:|:---:|:---:|:---:|
| <img src="docs/screenshots/inicio.png" width="180" alt="Home with board folders"> | <img src="docs/screenshots/quadro.png" width="180" alt="Kanban board"> | <img src="docs/screenshots/arraste.png" width="180" alt="Card being dragged between columns"> | <img src="docs/screenshots/cartao.png" width="180" alt="Card details"> | <img src="docs/screenshots/voz.png" width="180" alt="Create a card by voice"> |
-->

## About the Project

A Trello-style personal organizer with a friendly tone and a pastel palette. What sets it apart is how cards move: within a column, across columns, and in batches, as smoothly as a desktop kanban.

- **Boards in folders**, each folder with its own color and icon, pinning, and accent-insensitive search
- **Kanban board** with card dragging and column reordering by holding the header, multi-select to move, archive, or delete in bulk, filters, and search with highlighting
- **Full card**: description, colored labels, priority, due date with reminder, checklist with progress, and photos from the camera or gallery
- **Visual deadlines**: the sticky note changes when its due date is near or past
- **Calendar** with month and week views and optional sync with the iPhone calendar
- **Create cards by voice**: you speak and Apple Intelligence fills in title, description, date, and column; you always review before saving
- **Column automations**, such as checking the whole checklist when a card moves to "Done"
- **Shake to undo**, with a history of the last 20 actions
- **Board templates**, ready-made and custom

Everything stays on the device: no backend, no account.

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
| Zod (drizzle-zod) | ^4.6.7 | Validation of every database read, with schemas derived from the tables |
| NativeWind | 4.2.7 | Utility styling with Tailwind and centralized color tokens |
| expo-speech-recognition | ^58.2.0 | Speech transcription |
| Foundation Models (Swift) | iOS 26 | Apple's on-device AI, in a custom Expo module |
| Jest + Testing Library | ~30.5.2 / ^14.1.0 | Tests for rules, repositories, ViewModels, and components |

## Technical Decisions

### Dragging on the UI thread

When held, the card is drawn as a "ghost" above the screen that follows the finger on both axes. The column under the finger, the drop slot, and edge auto-scrolling are computed on the UI thread. On release, the real card takes over from the same point and settles with a spring inside its own list, so the bounce follows the scroll. The target is 60fps with around 300 cards per board, and the board doesn't freeze with thousands.

### Local-first, with the schema as the single source

The Drizzle tables are the single source of truth: Zod schemas and TypeScript types are derived from them, and every read goes through Zod. Folders, boards, columns, cards, and checklist items are ordered by decimal position: moving an item writes only that item, at the midpoint between its neighbors.

### On-device AI, with a fallback

The spoken card is built by Apple Intelligence through Foundation Models, in a native Swift module. Without Apple Intelligence, or on error, timeout, or a malformed response, a rule-based interpreter takes over. Nothing leaves the phone.

### Undo as data

The history is an immutable stack of up to 20 actions, each storing the operation that reverses it. Deleting a board, for example, can be undone from the snackbar or by shaking the phone, and everything returns with the same ids and positions.

### Tests against real SQL

Repositories are tested on an in-memory SQLite with the real migrations, with no database mock. ViewModels run with `renderHook` on top of those repositories. One test checks the WCAG AA contrast of every theme color pair. CI runs lint, typecheck, and tests with coverage on every PR.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/en/) 22 (version in `mobile/Pinny/.nvmrc`)
- [Xcode](https://developer.apple.com/xcode/) with a simulator or an iPhone (macOS only)
- For voice creation with AI: an iPhone on iOS 26 with Apple Intelligence turned on (without it, the app uses the rule-based interpreter)

Development is **iOS first**: Android isn't tested yet. The project uses a dev client, not Expo Go.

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
```

## Project Structure

```
mobile/Pinny/
├── src/
│   ├── app/          # Expo Router routes: tabs, screens, and native sheets
│   ├── features/     # One folder per feature, each with model/, viewmodel/, and view/
│   │                 # board, card, folders, templates, calendar, calendarSync, voice,
│   │                 # automations, history, reminders, settings, feedback
│   ├── components/   # Shared components: Card, Column, glass buttons, Skeleton…
│   ├── db/           # Drizzle schema, client, and migrations
│   ├── theme/        # Colors, typography, and motion tokens
│   ├── i18n/         # UI copy in pt-BR
│   ├── hooks/        # Shared hooks
│   ├── utils/        # Pure functions (decimal position, text, dates)
│   └── test/         # Factories, test database, and native mocks
├── modules/
│   ├── apple-intelligence/  # Swift Expo module using Foundation Models
│   └── shake-to-undo/       # Swift Expo module for the shake gesture
└── plugins/          # Config plugins (vector tab bar icons)
```

Product and design decisions live in [CLAUDE.md](CLAUDE.md), code rules in [REGRAS.md](REGRAS.md), and the change history in [CHANGELOG.md](CHANGELOG.md) (all in Portuguese).

## Next Steps

From the [roadmap](todo.md):

- **Settings and privacy** (stage 12)
- **Home screen widget and Live Activity** with upcoming cards (stage 13)
- **Polish, View tests, and App Store release** (stage 14)

## License

[MIT](LICENSE) © Enzo Felix

## Author

**Enzo Felix** — Mobile Developer

[GitHub](https://github.com/EnzoFelyx) · [LinkedIn](https://www.linkedin.com/in/enzofelyx/) · [enzofelyx@gmail.com](mailto:enzofelyx@gmail.com)
