# Design of zplaner

How zplaner looks and moves. Read this before you build or change UI.

The look starts from the liquid-glass language used in Kurspool, then becomes warmer and a little more alive, because zplaner is a personal planner with books, shelves, and vision boards.

Inspiration and component sources:

- [shadcn/ui](https://ui.shadcn.com/)
- [21st.dev](https://21st.dev/)
- [motionin.design](https://motionin.design/)
- [60fps.design](https://60fps.design/)
- [typeui.sh](https://www.typeui.sh/)
- [recent.design](https://recent.design/)
- [awwwards.com/sites](https://www.awwwards.com/sites)

Take ideas from those pages. Do not copy paid kits, their images, or their source.

## In short

1. **Clear glass on a soft coloured ground.** Colour lives in the ground. Panes on top stay neutral.
2. **One warm accent** for the main action, selection, focus, and done. Default accent is a deep teal-green. People can pick a ground set in settings.
3. **Personal, calm, motivating.** Books and shelves may feel tactile. Motion still explains a change and then stops.
4. **Few words.** Icons carry navigation. Every icon-only control has an accessible name and a tooltip.
5. **Readable first.** WCAG 2.2 AA, `prefers-reduced-motion`, `prefers-reduced-transparency`, light and dark, and load time come before effects.

## Color

- Ground: a few large, soft CSS gradient spots. The signed-in ground stands still.
- Ground sets: `dawn` (default), `ocean`, `forest`, `lavender`, `sunset`, `sand`, no colour, or four custom colours.
- Accent on light: `#0f6e62`. Accent on dark: `#3dceb6`.
- Red is only for errors.
- Done is accent plus a check and a word.
- Light and dark share layout, size, and order.

## Glass

The material lives in one shared place. Features use it; they do not recreate it.

| Surface | Use |
| --- | --- |
| ground | Coloured background, once per frame |
| rail | Floating icon sidebar |
| pane | Cards, shelves, books, forms on the ground |
| surface | Bars, dialogs, slide-overs above content |
| tile | Icon tiles |

- A thin milky fill, a 1 px rim that catches light, and one soft shadow make the glass.
- Surfaces with text are milkier than surfaces with icons.
- At most two large `backdrop-filter` layers at once: the rail and the layer behind a dialog or slide-over.
- Reduced transparency turns panes opaque.

## Type, shape, icons

- Font: Manrope.
- Icons: Lucide.
- Cards 24 px radius. Buttons and switches fully round.
- Desktop: floating icon rail on the left, about 60 px, icons only.
- Small screens: the same icons as a bar at the bottom.
- Pages with lists use the full width. Reading text stays narrow.

## Motion

- Hover, focus, press, load, error, and success get a short answer.
- Signed-in motion lasts at most 0.35 seconds and uses `transform` and `opacity`.
- Easing: `cubic-bezier(0.2, 0.9, 0.25, 1)`. Motion settles and does not bounce.
- Books on a shelf may lift a few pixels on hover. Opening a book is a short rise of the page.
- Dashboard cards rise once, in a short cascade, then stay still.
- `prefers-reduced-motion` turns movement off.

## Pages

- Icon rail: Dashboard, Agenda, Notes, Calendar, Vision, Search, Settings.
- Agenda and notes are shelves of books. A book opens to pages.
- Details open as a slide-over from the right. Back closes the slide-over and returns to the same scroll position.
- Settings: one row per setting. Language, theme, ground, timezone. A choice applies at once.
- Empty states use an icon and a few words, plus the action that fills the shelf.

## Public pages

Landing, setup, login, and invite use the same glass. The ground may drift slowly. A control stops motion that runs by itself. With reduced motion the ground stands still from the start.

## PWA

Installable as `zplaner`, standalone, with theme colour and icons for desktop and home screen. The installable shell still needs the network for data.
