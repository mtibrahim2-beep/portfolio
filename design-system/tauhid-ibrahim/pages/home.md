# Site design notes (take precedence over MASTER.md)

December 2026 redesign: a corporate finance site with the working parts of a financial
intelligence tool. Tokens live in `src/app/globals.css`.

## Principles
- **Statements are the visuals.** Charts sit inside financial statements instead of beside them, so
  each one reads as a document first. No decorative shapes, gradients or stock imagery.
- **The hero answers the philosophy statement.** Its three views are what happened, why it happened
  and what comes next.
- **Navy means analysis.** It is kept for the hero statement, analytical visuals, the simulator, the
  philosophy section and the footer. Everything else is light.
- **Motion only answers an action**, including the confetti on a completed reconciliation. It respects
  reduced motion. Figures never count up: a half-finished number is a wrong number.
- **Navigation is an icon rail** on wide screens. It opens with its labels on hover or keyboard focus, over the
  page so nothing shifts. Where there is no hover, labels are always shown: under the icons on large touch
  screens, and in the bottom bar on phones.
- **Place him first.** The first screen names the current job, employer and city.
- **Evidence has an order.** One lead project, two more full case studies, three short entries. Extra
  case study sections appear only when the owner has confirmed the facts.
- **Phones get less, not smaller.** Only the lead card keeps its visual, and the simulator starts closed.
- **Sample means sample.** Every invented figure is labelled where it appears. The MIS model uses invented journals
  (`src/lib/mis.ts`) and "Year 1" dates. Never load real or scaled company figures into it.

## Trying other designs
Open any page with `?customize`. The panel (`src/components/CustomizerPanel.tsx`) overrides the tokens in that browser
only. To publish a look, copy its settings and move the values from `src/lib/theme.ts` into `globals.css`.

## Colour
The owner chose Forest with Bricolage Grotesque headings in December 2026. Four colours (main #16301F, accent #A6572B,
highlight #D9B65C, page #F7F8F4) feed `palette()` in `src/lib/theme.ts`, which works out every token for light and dark.
Tests check contrast in both modes and that `globals.css` matches.

- `surface` is a card, `ink` is strong text and rules, `primary` and `on-primary` are solid buttons. These change with the mode.
- `navy`, `blue`, `mist`, `steel`, `gold`, `jade` and `coral` belong to the dark panels and are the same in both modes. The
  names predate Forest. Use `white` only there.
- `jade` means good and `coral` means bad in every theme, whatever the accent.
- The mode follows the device until the visitor uses the button in the header.

## Type
Bricolage Grotesque for headings and large figures. Inter for text. Tabular numerals (`.figure`) wherever amounts
line up in columns.
