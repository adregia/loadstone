# Database

The tables in Loadstone's local SQLite database, `loadstone.db`. The README's
[Database](../README.md#database) section explains how to change them.

```mermaid
erDiagram
    programs ||--o{ saves : "has"
    versions ||--o{ saves : "is the text of"
    exercises ||--o| user_exercise_details : "has"

    programs {
        text id PK
        integer opened_at
    }
    versions {
        text hash PK
        blob text
    }
    saves {
        integer position PK
        text id UK
        text program_id FK
        text hash FK
        integer saved_at
        text reason
    }
    exercises {
        text id PK
        text name
        text name_key UK
        text default_equipment
        text primary_muscles
        text secondary_muscles
        text search_aliases
        text source
        integer created_at
    }
    user_exercise_details {
        text exercise_id PK, FK
        text instructions
        text video_url
    }
```

Each save records that a program had a particular version of its text at a particular time,
and why it was saved: `created` for the text a program starts with, or `edit` for a change.
Identical text is stored only once, even across programs.

An exercise's `source` is `built-in` or `custom`. The built-in ones are defined in
`apps/app/src/exercises/built-in-exercises.ts`. Each time the app starts, it adds the ones
that are missing and updates the ones that changed. It never deletes a row or touches a
custom exercise, even one that has the name of a built-in. The details are what the user adds
to an exercise of either kind.

A program refers to an exercise by its name, not its `id`. `name_key` is the name in lowercase,
which is how Workload compares names. The muscles and the search aliases are JSON arrays.

This diagram is written by hand, so update it whenever a migration changes the tables.
