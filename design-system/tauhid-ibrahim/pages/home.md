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
- **Motion only answers an action.** The exceptions are the snapshot count-up and the confetti on a
  completed reconciliation. Both respect reduced motion.
- **Sample means sample.** Every invented figure is labelled where it appears.

## Colour

| Token | Hex | Use |
|---|---|---|
| navy | #14283F | headings, primary button, analytical panels |
| blue | #203F5C | secondary surfaces on navy, button hover |
| emerald | #16866A | status, positive, focus ring |
| page | #F7F8F6 | page background |
| gold | #C5A46D | totals and follow-up items on navy; decorative only on light (2.4:1 on white) |
| slate | #64748B | icons and large text |

The brief's slate and emerald measure 4.47:1 and 4.24:1 on the page background, just short of WCAG
AA for body text. Small text therefore uses `slate-text` #55657A (5.59:1) and `emerald-text` #0F6B54
(6.06:1). On navy: `mist` 7.31, `jade` 6.90, `coral` 7.21, gold 6.34.

## Type
Manrope for headings and large figures. Inter for text. Tabular numerals (`.figure`) wherever amounts
line up in columns.
