# Glossary

Each term of the statusline library once, grouped by what it names and in alphabetical order inside each group.

## Layers

| Term     | Meaning                                                                                                             |
| -------- | ------------------------------------------------------------------------------------------------------------------- |
| adapter  | The layer `adapter/` that turns a `HostRecord` into a `StatuslineSnapshot`. Its public function is `buildSnapshot`. |
| core     | The layer `core/` that turns a snapshot into a view model. It imports no other layer of the library.                |
| facade   | The one function `statusline`, an interface over the three layers.                                                  |
| host     | Pi or Claude Code, and the package that holds the code for it.                                                      |
| renderer | The layer `renderer/` that turns a view model into a row and paints it through a `HostPainter`.                     |

## Records

| Term            | Meaning                                                                                                       |
| --------------- | ------------------------------------------------------------------------------------------------------------- |
| data model      | `StatuslineDataModel`: the snapshot plus every value computed from it, before any display text.               |
| `FieldRule`     | What a profile says about one field: required, optional or not allowed.                                       |
| `HostProfile`   | A host's name and one `FieldRule` for each field of the snapshot.                                             |
| `HostRecord`    | The base record that the library accepts: only the directory is required.                                     |
| `ProfileRecord` | The record of one host, derived from its profile. Every `ProfileRecord` is a `HostRecord`.                    |
| snapshot        | `StatuslineSnapshot`: what a host reported about a session, with a default for every field the host left out. |
| `StatuslineRow` | The row that every host paints: the segments of the left side and the right side.                             |
| `UISegment`     | One visible piece of the row, made of one or more spans.                                                      |
| `UISpan`        | A run of text with one style.                                                                                 |
| view model      | `StatuslineViewModel`: the ready-to-draw texts, with no color.                                                |

## Painting

| Term          | Meaning                                                                                                       |
| ------------- | ------------------------------------------------------------------------------------------------------------- |
| `HostPainter` | The record of four functions that a host supplies: `paintText`, `joinSpans`, `joinSegments` and `placeSides`. |
| `Level`       | How full a share of an allowance is: low, medium, high, critical or full.                                     |
| `RowTheme`    | The look of the row: placement and style of each field, the gap and the hex colors.                           |
| `SpanColor`   | The color of a span as a host applies it: plain, muted or a hex color.                                        |

## Functions

| Term                | Meaning                                                                                            |
| ------------------- | -------------------------------------------------------------------------------------------------- |
| `buildHostRecord`   | The function of a host that reads what the host reports and returns a `ProfileRecord`.             |
| `buildRow`          | The renderer function that places and styles the fields of a view model into a `StatuslineRow`.    |
| `buildSnapshot`     | The adapter function that fills the defaults of a `HostRecord` and returns a `StatuslineSnapshot`. |
| `buildViewModel`    | The core function that runs the two stages, `enrichSnapshot` and `transformViewModel`.             |
| `createHostPainter` | The function of a host that makes the `HostPainter` of one render.                                 |
| `paintRow`          | The renderer function that walks the row and calls the functions of the `HostPainter`.             |
| `statusline`        | The facade function: `statusline(record, painter)`.                                                |

## Stage verbs

| Term        | Meaning                                                                   |
| ----------- | ------------------------------------------------------------------------- |
| `enrich`    | The verb of stage 1: add computed values to a record and keep the record. |
| `paint`     | The verb of the last stage: turn the row into the output of the host.     |
| `transform` | The verb of stage 2: shape the record into what the view needs.           |
