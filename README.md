<h1 align="center">
  <img src="docs/images/loadstone-icon.svg" alt="" width="96" height="96">
</h1>

<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/loadstone-wordmark-dark.svg">
    <img src="docs/images/loadstone-wordmark-light.svg" alt="Loadstone" height="32">
  </picture>
</h1>

<h3 align="center">An app for running, editing, and sharing training programs.</h3>

<p align="center">For iOS, Android, and the Web. Programs are written in <a href="https://github.com/adregia/workload">Workload</a>.</p>

<p align="center">
  <a href="#layout">Layout</a> ·
  <a href="#setup">Setup</a> ·
  <a href="#checks">Checks</a> ·
  <a href="#license">License</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/status-early-orange" alt="Status: early">
  <a href="#license"><img src="https://img.shields.io/badge/license-AGPL--3.0-blue" alt="License: AGPL-3.0"></a>
  <img src="https://img.shields.io/badge/expo-SDK%2058-informational" alt="Expo SDK 58">
  <img src="https://img.shields.io/badge/node-26%2B-informational" alt="Node.js 26 or later">
</p>

**Loadstone is an app for running, editing, sharing, and expressing training programs**
written in the [Workload](https://github.com/adregia/workload) language. It will parse,
show, edit, run, and log them on iOS, Android, and the Web.

> **Status: early.** So far, this repository holds the project setup, the theme, the
> base components, and the app shell. The screens inside the shell are placeholders.

## Contribution

### Layout

| Path                 | Contents                                              |
| -------------------- | ----------------------------------------------------- |
| `apps/app`           | The Expo app; its screens are the routes in `src/app` |
| `packages/workload`  | Parsing and resolving programs                        |
| `packages/ui`        | The theme and the components shared by every screen   |
| `packages/record`    | The record of completed workouts                      |
| `packages/exercises` | The exercises and equipment for programs              |

### Setup

You need Node.js 26 or later and pnpm on your `PATH`.
[Corepack](https://github.com/nodejs/corepack) installs the version pinned in
`package.json`:

```sh
npm install --global corepack
corepack enable pnpm
pnpm install
```

The app runs in a development build, not in Expo Go. From `apps/app`:

```sh
pnpm web      # in a browser
pnpm android  # builds and installs the app; needs the Android SDK
pnpm ios      # builds and installs the app; needs macOS and Xcode
pnpm start    # serves a development build that's already installed
```

A development build contains the app's native modules, so build it again after an update
that adds or changes one.

The `/style-guide` route currently reflects the theme and every component in light and dark.

`eas.json` defines development builds on EAS: `development` for devices, and
`development-simulator` for the iOS Simulator. To start one from `apps/app`, with
access to the project on Expo:

```sh
npx eas-cli build --profile development --platform android
npx eas-cli build --profile development-simulator --platform ios
```

### Checks

`pnpm check` runs the same checks as CI:

| Command             | Checks                                                                        |
| ------------------- | ----------------------------------------------------------------------------- |
| `pnpm format:check` | Formatting with Prettier; `pnpm format` applies the fixes                     |
| `pnpm typecheck`    | Types in every workspace                                                      |
| `pnpm lint`         | ESLint with strict rules for types, React, Tailwind classes, and import order |
| `pnpm fallow`       | Unused code and dependencies, duplication, and import cycles                  |
| `pnpm test`         | Vitest in every workspace                                                     |
| `pnpm deps`         | App dependencies against the versions the Expo SDK supports                   |

## License

Copyright (C) 2026 Ahmed Dregia

Loadstone is licensed under the GNU Affero General Public License, version 3 only
([LICENSE](LICENSE)).
