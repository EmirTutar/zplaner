# Design of zplaner

How zplaner looks and moves. Read this before you build or change UI.

zplaner is a cheerful household planner. Glass sits over a candy-coloured ground, books stand on shelves, and the day has a sky. The look may take ideas from Kurspool glass, then become more personal, more colourful, and more fun to open.

Inspiration and component sources:

- [shadcn/ui](https://ui.shadcn.com/)
- [21st.dev](https://21st.dev/)
- [Magic UI](https://magicui.design/)
- [Aceternity UI](https://ui.aceternity.com/)
- [motionin.design](https://motionin.design/)
- [60fps.design](https://60fps.design/)
- [typeui.sh](https://www.typeui.sh/)
- [recent.design](https://recent.design/)
- [awwwards.com/sites](https://www.awwwards.com/sites)

Take ideas from those pages. Do not copy paid kits, their images, or their source.

## In short

1. **Frosted glass on a living candy ground.** The ground, floating colour blobs, the day scene, and the cards all carry colour. Panes stay readable.
2. **Candy magenta is the action accent.** Supporting colours mark navigation, events, notes, goals, boards, and book covers. People can pick a ground set in settings.
3. **Personal, tactile, motivating.** Shelves, paper, wood, sky, sparkles, and shine belong here. Ambient scene motion is allowed. Interaction motion still explains a change.
4. **Few words.** Icons carry navigation. Every icon-only control has an accessible name and a tooltip.
5. **Readable first.** WCAG 2.2 AA, `prefers-reduced-motion`, `prefers-reduced-transparency`, light and dark, and load time come before effects.

## Color

- Ground: large saturated CSS gradient spots, floating colour blobs, a faint paper grain, and a slow drift. Reduced motion stops the drift.
- Ground sets: `dawn` (default), `ocean`, `forest`, `lavender`, `sunset`, `sand`, no colour, or four custom colours.
- Accent on light: `#c42b6a`. Accent on dark: `#ff8fb3`.
- Supporting colours may tint cards and chips: coral, gold, teal, sky, lilac, mint, and peach.
- Icons are white. Decorative icons sit on a dark chip so they stay readable.
- Buttons live in shared glass. Primary is a glossy magenta capsule with a white label. Secondary is liquid glass. Delete is red glass. Icon buttons are dark glass with a white icon.
- Own events stay teal. Subscribed days stay slate-blue. Goals stay rose. Notes stay sand. Vision pins stay clay.
- Red is only for errors.
- Done is accent plus a check and a word.
- Light and dark share layout, size, and order.
- Ink, muted text, fields, paper, and the accent switch with the theme so every label stays readable. `system` follows the device.

## Glass

The material lives in one shared place. Features use it; they do not recreate it.

| Surface | Use |
| --- | --- |
| ground | Coloured background, once per frame |
| rail | Floating icon sidebar |
| pane | Cards, shelves, books, forms on the ground |
| surface | Bars, dialogs, slide-overs above content |
| tile | Icon tiles |
| button | Primary, glass, danger, and icon actions |

- Frosted glass uses blur, a milky fill, a 1 px rim that catches light, and one soft shadow.
- Panes, the rail, and surfaces may all frost. The ground must still show through.
- Surfaces with text are milkier than surfaces with icons.
- Cards may carry a clear tint for the kind of content they hold.
- A slow shine may travel around a pane rim.
- Reduced transparency turns glass opaque and removes blur.

## Type, shape, icons

- Display: Fraunces for greetings, shelf titles, and book names.
- UI: Manrope.
- Icons: Lucide.
- Cards 24 px radius. Buttons and switches fully round.
- Hover lifts a button by a pixel. Press scales it slightly. Reduced motion turns that off.
- Desktop: floating icon rail on the left, about 72 px, icons only. The icons are white.
- Small screens: the same white icons as a bar at the bottom.
- Pages with lists use the full width. Reading text stays narrow.

## Motion

- Hover, focus, press, load, error, and success get a short answer.
- Interaction motion lasts at most 0.35 seconds and uses `transform` and `opacity`.
- Pages enter with a short rise. Slide-overs enter from the side. Theme changes ease colour, not layout.
- Ambient motion may run on the ground, floating blobs, sparkles, shine rims, and the dashboard sky.
- Easing: `cubic-bezier(0.2, 0.9, 0.25, 1)`. Interaction motion settles and does not bounce.
- Books on a shelf may lift a few pixels on hover. Cards may lift a little. Opening a book is a short rise of the page.
- Dashboard cards rise once, in a short cascade, then stay still.
- A control pauses ambient motion that runs by itself.
- `prefers-reduced-motion` turns movement off.

## Pages

- Icon rail: Dashboard, Agenda, Notes, Calendar, Vision, Search, Settings.
- The dashboard opens with an illustrated sky for the current daypart, then today's events, goals, notes, and a short book shelf.
- Calendar days and event chips use solid colour and strong ink so today and subscribed days stay distinct in light and dark. Vision boards read as pinned cards.
- Agenda and notes are shelves of books on a wooden ledge. Covers have a spine, page edge, and ribbon. A book opens to an index and a lined paper page.
- Details open as a slide-over from the right. Back closes the slide-over and returns to the same scroll position.
- Settings: one row per setting. Language, theme, ground, motion, timezone. A choice applies at once.
- Empty states use an icon and a few words, plus the action that fills the shelf.

## Public pages

Landing, setup, login, and invite use the same glass. The ground may drift slowly. A control stops motion that runs by itself. With reduced motion the ground stands still from the start.

## PWA

Installable as `zplaner`, standalone, with theme colour and icons for desktop and home screen. The installable shell still needs the network for data.
