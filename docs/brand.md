# Brand

How Pantoffel looks, and why. The values live in `apps/web/src/lib/styles/app.css`; this page explains them.

## Idea

A page is the front of a building. Neighbours differ, the building is one: every letter of the wordmark comes from another typeface, and a strict grid of windows holds them together. The mixed letters appear in the wordmark and on the home page only. Everything else is set in one plain typeface.

## Colours

| Name    | Light     | Dark      | Use                                               |
| ------- | --------- | --------- | ------------------------------------------------- |
| paper   | `#e4e5d9` | `#10192f` | the wall: background of every page                |
| surface | `#f7f7f1` | `#1c2743` | a pane: fields, buttons, rows, messages           |
| ink     | `#14213d` | `#eceddf` | text, frames, pressed choices                     |
| body    | `#2b3650` | `#d5d7cd` | running text                                      |
| muted   | `#4c566b` | `#a9b0bd` | dates, hints                                      |
| rule    | `#a9ad9f` | `#46536f` | thin dividers, never the only border of a control |

Five flat colours fill windows and serve as the accent a group picks. All have at least 4.5:1 contrast under white and on paper. In the dark theme the accent is mixed halfway with white.

| Name                 | Value     |
| -------------------- | --------- |
| groen (site default) | `#2d6b50` |
| blauw                | `#1f4a86` |
| rood (`baksteen`)    | `#b8251a` |
| pruim                | `#76508c` |
| oker                 | `#8f520a` |

Red doubles as the colour of errors.

## Type

Archivo Variable, self-hosted from `@fontsource-variable/archivo`. Headings 700, buttons and labels 600, text 400. Sizes: 0.875, 1, 1.125, 1.375 rem, and page titles from 2.125 to 3 rem. No capitals for labels.

## Shape

- Frames are 2px in ink, corners are square, there are no shadows or gradients.
- Things that belong together share one frame, divided like floors: lists of members, the menu of a group, the tab bar.
- Anything to tap is at least 44px high.
- Focus is a 3px outline in the accent.

## Movement

One thing moves: on the home page a blind comes down in the window you press (320 ms). With `prefers-reduced-motion` it is simply down.

## Wordmark and mark

`src/lib/brand/letters.ts` holds the nine letters as outlines, `Wordmark.svelte` sets them on one line, and `Logo.svelte` is one window with the p. After a change, `pnpm --filter @closeknit/web icons` makes the favicons and the share image again.

| Letter   | Font                            | Copyright                          |
| -------- | ------------------------------- | ---------------------------------- |
| p        | EB Garamond Italic              | The EB Garamond Project Authors    |
| a        | Rubik Wet Paint                 | The Rubik Filtered Project Authors |
| n        | Source Serif 4                  | Adobe                              |
| t, e     | Archivo, condensed and expanded | The Archivo Project Authors        |
| o        | Bungee Hairline                 | The Bungee Project Authors         |
| first f  | IBM Plex Serif SemiBold         | IBM Corp.                          |
| second f | Big Shoulders Display Black     | The Big Shoulders Project Authors  |
| l        | IBM Plex Mono Medium            | IBM Corp.                          |

All are under the SIL Open Font License 1.1 (`LICENSES/OFL-1.1.txt`).

## Not

Stretched letters, neon, gradients, rounded cards, stock photos of neighbours, mixed letters inside the app. The home page names only what works; examples are labelled as examples.
