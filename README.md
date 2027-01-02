# Zheng Haowei · Portfolio

[Open the portfolio](https://zhenghaoweivsc.github.io/Portfolio/)

Two independently rotating Earths approach each other over one calendar year. Drag either globe to spin it. Select the day Earth for Experience or the night Earth for Projects. Spin or open the Moon to see how the website works. Tab, the arrow keys, Enter and Escape also work. Each section remembers its reading position until the page is reloaded.

## Timeline

The countdown rolls over at 00:00 UTC on 1 January each year. Every visitor targets the same instant. The next year has 365 or 366 days, including Gregorian century exceptions. The timeline uses the device clock, so an inaccurate clock will shift the event for that visitor. The Earths return to their far positions during the last four seconds of the twelve-second explosion. Reduced motion skips the explosion, automatic spin, momentum and camera move.

The scene uses a time-scaled radial free fall with an accelerated last 22 seconds. Debris follows a softened central gravity model. The Moon sits directly beneath the hours in the countdown. This is a cinematic scene with exaggerated distances and speeds. Each Earth turns once every eight minutes under its own idle rotation. Dragging rotates the texture in three dimensions without moving the source of light.

## Development

Use a current Node.js LTS release with npm.

```sh
npm ci
npm run dev
```

Edit the app in `src/`. Its two original HTML sections, new Moon build log and profile are in `src/portfolio/`. Tests compare these with the original [Boatfolio](https://github.com/ZhengHaoweiVSC/ZhengHaoweiVSC.github.io) content.

The local dev path `/tests/preview.html?time=-5&play` runs the collision from five seconds before impact. Omit `&play` for a fixed timestamp or add `&cpu` to check the software renderer. This test entry is excluded from Pages.

## Release

```sh
npm run pages
```

This builds the site, runs the tests and updates the generated root `index.html` and `public/compiled/`. Commit both with source changes. GitHub Pages serves the root of `main`. The standalone static build is also available in `dist/client/` after building.

## Assets

The Earth day, night, cloud and Moon maps by [Solar System Scope](https://www.solarsystemscope.com/textures/) are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The Earth maps were resized from 8K to 4096 × 2048 and the Moon from 2K to 1536 × 768. All four maps were encoded as WebP and shaded at runtime. The background is an original generated starfield. Font, React and Phosphor licences are in [public/licenses](public/licenses).

The original SWICS, Odyssey and coffee images came from [Boatfolio](https://github.com/ZhengHaoweiVSC/ZhengHaoweiVSC.github.io). The Boatfolio and solver screenshots show the original projects. The DurHack thumbnail uses all 16 [Mona Lisa pieces](https://github.com/Yaphina/Durhack-2026/tree/HEAD/mona%20lisa%204x4%20puzzle) and their [target positions](https://github.com/Yaphina/Durhack-2026/blob/HEAD/puzzle_decentralized.py), with extra spacing to show the joins. The flight illustration combines generated aerial artwork with an example JFK–LHR route.
