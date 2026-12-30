# Database

The tables in Loadstone's local SQLite database, `loadstone.db`. The README's
[Database](../README.md#database) section explains how to change them.

```mermaid
erDiagram
    programs ||--o{ saves : "has"
    versions ||--o{ saves : "is the text of"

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
```

Each save records that a program had a particular version of its text at a particular time,
and why it was saved: `created` for the text a program starts with, or `edit` for a change.
Identical text is stored only once, even across programs.

This diagram is written by hand, so update it whenever a migration changes the tables.
