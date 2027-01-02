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
  <a href="#database">Database</a> ·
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
> base components, the app shell, a library that keeps programs on the device, a list of
> exercises, and the layer that loads and calls Workload. No screen uses the last two yet,
> and the screens that show, edit, and schedule a program are placeholders.
>
> The library and the Workload layer work on the Web only for now. A browser lets one
> Loadstone tab at a time open the library.

## Contribution

### Layout

| Path          | Contents                                                      |
| ------------- | ------------------------------------------------------------- |
| `apps/app`    | The Expo app                                                  |
| `packages/ui` | The theme, and components that know nothing of the app's data |

Most code belongs in `apps/app/src`, which has a folder for each feature:

| Folder      | Contents                                                              |
| ----------- | --------------------------------------------------------------------- |
| `app`       | Routes only; Expo Router turns each file into a screen                |
| `shell`     | What surrounds every screen: the navigation, headers, and page layout |
| `programs`  | Programs: their tables, queries, state, and components                |
| `exercises` | The built-in and custom exercises, and searching them                 |
| `language`  | Loading Workload, calling its functions, and finding editor offsets   |
| `storage`   | The database that every feature shares, and its migrations            |
| `theme`     | The choice of light or dark                                           |

A new feature gets its own folder, laid out like `programs`: components go in
`components/`, tables in `schema.ts`, and tests beside the code they test. A component
belongs in `packages/ui` only if it needs nothing from the app, such as a button or a
dialog. Other code becomes a package only when something outside the app needs it.

A lint rule guarantees that Workload bindings are accessed through `language` rather than `workload-uniffi` directly. To change the version of the package, run `pnpm add` from `apps/app` with the URL of that release's tarball. The iOS and Android builds leave
the bindings out for now, through `expo.autolinking.exclude` in `apps/app/package.json`.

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

### Database

Everything is stored in one SQLite database on the device. Each feature defines its own
tables with [Drizzle](https://orm.drizzle.team), in `apps/app/src/<feature>/schema.ts`.
Any file at that path is picked up automatically, so a new feature only has to add one.
[docs/database.md](docs/database.md) has a diagram of the tables.

Migrations bring the databases people already have up to date. They're generated from the
schema files, and all features share one numbered sequence in
`apps/app/src/storage/migrations`. To add or change a table:

1. Edit the feature's `schema.ts`.
2. From `apps/app`, generate the migration, with a name that describes the change:

    ```sh
    pnpm migration --name add-workout-logs
    ```

3. Read the new `.sql` file, and check that it keeps existing data.
4. Run `pnpm test`. It fails and prints the new migration's hash; add that to the end of
   `published` in `src/storage/migrations.test.ts`.
5. Update the diagram in `docs/database.md`.
6. Commit the schema, the test, the diagram, and everything generated in `migrations`
   together.

Once a migration has been merged, never edit, rename, or delete it: devices have already
run it, and won't run it again. To correct one, change the schema and generate another.

If you regenerate a migration before it's merged, run `pnpm web --clear` afterward, because
Metro doesn't notice when only a `.sql` file changes. Also, clear the site's data in your
browser, because its database has already run the old one.

A `schema.ts` can import another feature's tables, for example to reference them in a
foreign key. It can't import anything that needs Expo or React Native, because the
migrations are generated in Node.js.

### Checks

`pnpm check` runs these checks, and so does CI:

| Command             | Checks                                                                        |
| ------------------- | ----------------------------------------------------------------------------- |
| `pnpm format:check` | Formatting with Prettier; `pnpm format` applies the fixes                     |
| `pnpm typecheck`    | Types in every workspace                                                      |
| `pnpm lint`         | ESLint with strict rules for types, React, Tailwind classes, and import order |
| `pnpm fallow`       | Unused code and dependencies, duplication, and import cycles                  |
| `pnpm test`         | Vitest in every workspace, and the coverage of the app's logic                |
| `pnpm deps`         | App dependencies against the versions the Expo SDK supports                   |

The coverage threshold applies to the app's logic, which is the plain `.ts` files directly in
`programs`, `storage`, and similar folders. All of its lines and functions have to be covered,
and 90% of its branches. Files that only wrap the browser, the device, or React, or that only
help other tests, are left out by name in `apps/app/vitest.config.mts`.

Components and routes have browser tests instead, in `apps/app/e2e`. CI runs them too, at a
desktop and a phone size, with Playwright. To run them yourself:

```sh
pnpm --filter @loadstone/app exec playwright install chromium  # once
pnpm test:browser
```

This builds the Web app first, so it takes longer than `pnpm check`. When a test fails, it
prints a command that opens a recording of what happened.

## License

Copyright (C) 2026 Ahmed Dregia

Loadstone is licensed under the GNU Affero General Public License, version 3 only
([LICENSE](LICENSE)).
