# Rules for coding agents

- The plan and its decisions are in the Linear project "Loadstone v0.1".
- Language behavior belongs in the [Workload](https://github.com/adregia/workload)
  repository. If its documentation doesn't settle a question, ask the user rather
  than guess.
- Run `pnpm check` before finishing. Ask the user before you disable a rule or
  add an exception.
- Don't stage or commit changes without the user's explicit consent.
- Keep documentation and comments clear, natural, and precise. Use Oxford commas,
  and no em-dashes. Comment only on what the code can't show.
- Use the `code` type styles only for Workload source and file names. Everything
  else, including numbers, uses DM Sans. The style guide's `caption` and `overline`
  labels are the one exception.
- The app is in English only for now, but keep it easy to translate later. Write
  whole sentences with placeholders instead of joining pieces, format dates, times,
  numbers, and plurals through shared helpers, pass text into `packages/ui` from the
  app, and leave room in layouts for longer text.
- Put code in the folder of the feature it serves, in `apps/app/src/<feature>`. The
  README's "Layout" section describes the folders. `src/app` holds only routes, and
  `src/storage` holds nothing that belongs to a single feature.
- Add a component to `packages/ui` only if it needs nothing from the app. Don't create
  a package unless something outside the app needs the code; ask the user first.
- Define tables in the feature's `schema.ts`, and generate migrations with
  `pnpm migration --name <change>` from `apps/app`, as the README's "Database" section
  describes. Don't write or edit files in `src/storage/migrations` by hand. If the
  generated SQL would lose data, or `drizzle-kit` asks whether something was renamed,
  stop and ask the user.
- Never change a hash that's already in `published` in `migrations.test.ts`; only add
  to the end.
- Add a browser test in `apps/app/e2e` for each new feature that people use, and run
  `pnpm test:browser` after changing a screen. Test what a person can see and do, not
  how it's built.
- Don't lower the coverage threshold, or leave another file out of it, without asking
  the user.
