# Two Earths visual checks

final result: passed

The supplied 612 × 377 collision image was compared beside a 612 × 377 CSS-pixel frame of the renderer 0.3 seconds after contact, at 1×. The combined 1224 × 377 browser capture appears in the design review for this build. The screen-level reference was the [1200 × 740 Figma study](https://www.figma.com/design/6VzKhgLyxhjAqKSmbyfShv?node-id=2-2). The study used the supplied contact scene. The live opening has a deliberate gap and no gesture captions.

## Evidence and revisions

- The initial narrow layout placed text over bright terrain. Rechecked at 320 × 568, 390 × 844, 639 × 700 and 768 × 1024 with labels facing outwards. Both labels and their leaders are visible. The increased starting gap required a second adjustment on landscape phones. Rechecked at 844 × 390 and 1366 × 768 with both arrows clear of the rims.
- The impact reference has a diagonal pair, a brighter upper globe, blue atmosphere and a broad white-gold contact area. The first pass clipped cloud detail in highlights. After compressing highlights and widening the flare along the contact line, the close view showed separate cloud bands and illuminated cities. The real-time view retains more separation at first contact and shows fractures as the light expands.
- Rehearsed the animation from approach through impact, debris, empty sky and the next cycle in the browser. The earlier abrupt return of the flare was corrected by fading its impact multiplier before the planets reappear. The non-WebGL path uses the same map data with simpler lighting and effects.
- Tested pointer drag without accidental inspection, selection, details expansion, Escape, focus return and reopening Projects with the coffee setup expanded. Project assets loaded under the production subpath. Manrope carries the name and reading text, with IBM Plex Mono for dates, identifiers and countdown numbers. Automated comparisons against the old site cover the name, bio, links, five roles and four projects.
- Browser captures were reviewed at native CSS size through the in-app browser. No browser errors were observed in the final build. Viewport emulation does not replace testing on physical phones.

## Inspection update

Reviewed the panels using the published guides in [Superdesign](https://github.com/superdesigndev/superdesign-skill), [Impeccable](https://github.com/pbakaus/impeccable/blob/main/skill/reference/typeset.md), [Taste](https://github.com/Leonxlnx/taste-skill), [Hallmark](https://github.com/Nutlope/hallmark/blob/main/skills/hallmark/references/craft.md) and [Site Clone](https://github.com/cth9191/site-clone). The checks covered repeated layout elements, type, camera continuity, keyboard and motion states, and actual rendered positions.

At 1280 × 800, a repeated profile used to push content below the fold. A revised panel now shows three roles or the first project title, photo, description and award. The selected globe sits opposite the reading panel. A failed bio fade was removed, and the profile underneath the globe was visually verified in the compiled site. At 390 × 844, the Experience header retains the original bio and Projects opens on the work. Award text appears without a star.

The Moon has its own hit region and spins independently. A drag changed the lunar surface without opening the panel. Selecting it opened the build log. Resizing and returning to orbit preserved the two Earth controls. The initial Figma study predates these changes.

## New Year release

The earlier Figma frames are an interaction study. The browser is the reference for final lighting, the Moon, the calendar and the reading layouts.

1. **Opening scene passed.** Compared the Sun with the lit edges of both Earths at 1200 × 740, 768 × 1024, 639 × 700, 390 × 844 and 320 × 568. The old upper highlight faced away from the central light. The main and fallback renderers now share three light directions calculated from the same source. Moving the inspection camera keeps the phase of each body. The Moon follows the hours in the countdown. On short portrait screens the Experience label shifts down to leave space for the Moon.
2. **Rotation passed.** Three successive vertical drags continued over the pole without opening a panel. The Moon moved independently and opened on a separate click. Checked keyboard rotation, Enter and Escape. The rotation tests cover full revolutions, both directions and diagonal motion. Both Earths spin once every eight minutes. The Moon turns independently. A numerical test caught and corrected a small difference in release distance between 18 and 120 Hz.
3. **Experience passed.** The date, title and summary use the available column width, with space reserved for the disclosure arrow beside the date. Opened the first role and inspected the expanded list. At 390 × 844 the first description fits in two lines and the third role fits on screen. Desktop keeps the profile below the globe.
4. **Projects passed.** At 1200 × 740 the first project photo, description, award and repository link fit before scrolling. At 390 × 844 the coffee setup block wraps long commands. Reopening restored the expanded instructions and scroll position. Content tests check the imported HTML, profile and links against the old site.
5. **Build log passed.** The Moon enlarges on the right, with the build log on the left. Mobile uses the full width. The log describes the shared UTC clock and credits the source maps.
6. **New Year passed.** Rehearsed the last two seconds, collision, shock wave, debris and return through the local test entry. The countdown begins the next year at midnight UTC while the explosion plays. Tests cover leap days and the 2000, 2100 and 2400 century rules. The twelve-second scene is time-scaled. Slow fragments fall back, and the Moon remains in place for access.

## Contact and motion

Compared the email beneath the name and in the lower left at 1280 × 720 and 639 × 700. Keeping it with the name gives the visitor one place to look for identity and contact. At maximum separation, the upper Earth crowded the link on shorter screens. The link now moves to the lower left at 568 × 320 and 320 × 480, and stays under the name at 320 × 568, 375 × 667, 390 × 844, 639 × 700 and 844 × 390. The decision uses the widest orbit so the link stays in place throughout the year.

In the 390 × 844 rehearsal the day count disappeared at 23h 59m 59s and returned at midnight UTC. The Moon remained centered under the hours within 0.01 CSS pixels. Checked the daylight and night Earth highlights, lunar hover, a software-rendered drag, opening and closing with the return button, keyboard focus restoration and Escape during the lunar panel entrance. The email link uses the supplied address. No email was sent.

## Projects update

Reviewed the six entries on desktop and at 390 × 844 and 320 × 568. DurHack 11 sits between SWICS and HackSheffield 10. The puzzle diagram uses the project's sixteen pieces and the adjacent interface link opens the original screenshot. Reduced the size of the scattered pieces after two touched in the first preview. Adjusted the link text on small screens to keep both links on a single row.

The flight thumbnail shows a sample New York to London route. Boatfolio uses the supplied screenshot and links to the working previous site and its source. Verified that the original coffee setup still opens, and checked the original project copy independently of the new thumbnails.

### Review references

- [Taste Skill](https://github.com/Leonxlnx/taste-skill/blob/main/skills/taste-skill/SKILL.md) informed the removal of redundant numbered captions and the choice to let the globes dominate the frame.
- [Emil Kowalski](https://github.com/emilkowalski/skills/tree/main/skills/gestures) informed direct manipulation, momentum and interruptible camera travel.
- [Vercel React](https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices) and [Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines/blob/main/command.md) informed the timer, transient state, keyboard, focus and touch checks.
- [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) and [Ibelick's guidelines](https://github.com/ibelick/skills/tree/main/skills) informed target sizing, wrapping, motion cost and consistency. The [UI Skills catalogue](https://github.com/ibelick/ui-skills) links to the second repository.
- [Impeccable](https://github.com/pbakaus/impeccable/blob/main/skill/reference/polish.md) guided the final inspection of representative sizes, hidden content, reading order and controls.

The reference repositories were read as documentation. Their scripts, installers and automated review tools were not run. Checks used the existing project tools and browser. Browser captures were reviewed in the session. Phone testing used emulated dimensions. Hardware-level performance, physical touch devices and full screen-reader conformance remain unverified.
