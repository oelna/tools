# Appearance themes

Use the palette button in the header or mobile menu. The browser stores the
theme ID in `it-tools-theme`. An unknown ID falls back to Original. The
sun/moon menu separately controls light, dark and system mode.

## Add a theme

1. Copy `clean/` to a new directory and choose a unique, stable ID.
2. Change the name and the light and dark colors in the new `index.ts`.
   Both the custom controls and Naive UI use the values in `createMode`.
   Set `compact` to true for the grouped directory, compact tiles and
   collapsed desktop menu. Set it to false for the classic layout.
3. Scope the new stylesheet to its own `html[data-theme='your-id']`.
   Keep the shared controls in `src/ui` independent of individual IDs.
4. Import the definition into `src/themes/index.ts` and add it to
   `themes` under the new ID. The palette menu lists registered themes
   automatically.
5. For a different page background, add matching pre-paint colors and
   ID handling in the root `index.html`. This prevents a flash on reload.

Check both color modes and the mobile menu. Switching themes should keep
the current route and any unsaved tool input intact.
