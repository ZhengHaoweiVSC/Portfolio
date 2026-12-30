# Two Earths visual checks

final result: passed

The supplied 612 × 377 collision image was compared beside a 612 × 377 CSS-pixel frame of the renderer 0.3 seconds after contact, at 1×. The combined 1224 × 377 browser capture appears in the design review for this build. The screen-level reference was the [1200 × 740 Figma study](https://www.figma.com/design/6VzKhgLyxhjAqKSmbyfShv?node-id=2-2). The study used the supplied contact scene. The live opening has a deliberate gap and no gesture captions.

## Evidence and revisions

- The initial narrow layout placed text over bright terrain. Rechecked at 320 × 568, 390 × 844, 639 × 700 and 768 × 1024 with labels facing outwards. Both labels and their leaders are visible. The increased starting gap required a second adjustment on landscape phones. Rechecked at 844 × 390 and 1366 × 768 with both arrows clear of the rims.
- The impact reference has a diagonal pair, a brighter upper globe, blue atmosphere and a broad white-gold contact area. The first pass clipped cloud detail in highlights. After compressing highlights and widening the flare along the contact line, the close view showed separate cloud bands and illuminated cities. The real-time view retains more separation at first contact and shows fractures as the light expands.
- Rehearsed the animation from approach through impact, debris, empty sky and the next cycle in the browser. The earlier abrupt return of the flare was corrected by fading its impact multiplier before the planets reappear. The non-WebGL path uses the same map data with simpler lighting and effects.
- Tested pointer drag without accidental inspection, selection, details expansion, Escape, focus return and reopening Projects with the coffee setup expanded. Project assets loaded under the production subpath. Manrope carries the name and reading text, with IBM Plex Mono for dates, identifiers and countdown numbers. Automated comparisons against the old site cover the name, bio, links, five roles and four projects.
- Browser captures were reviewed at native CSS size through the in-app browser. No browser errors were observed in the final build. Viewport emulation does not replace testing on physical phones.
