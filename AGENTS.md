# Prototype Instructions

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

Build app UI in `src/`. Keep `.openai/hosting.json`, `worker/index.js`, `scripts/prepare-sites-build.mjs`, and `tests/sites-worker.test.mjs` intact so the same local prototype can be handed to Sites. Before a Sites handoff, run `npm run build` and `npm run test:sites`; the build must leave `dist/client/index.html`, `dist/server/index.js`, and `dist/.openai/hosting.json`.

## Portfolio design decisions

Keep the name as plain type, without a planet logo, badge or adjacent icon. At a 639 × 700 viewport the header name should be 23px. Preserve the author's own words, the project links and the coffee website setup instructions. Use the two Earths for Experience and Projects. Center the rotating Moon just below the hours field of the upper-right countdown. The Moon opens the build log. Show awards as text without decorative stars.

Leave the scene free of visible gesture instructions. Use the Earth labels, pointer shape, focus and hover feedback for discovery. Keep the larger initial separation so the year-long approach is visible.

Group the email link beneath the name in quieter Manrope text. Use the lower left only on screens where the link would crowd the upper Earth at its farthest point. Hide the days field during the last 24 hours. Keep the Moon anchored to the hours. Use subtle surface highlights on hover and keyboard focus. Let the reading panels fade back into orbit on close and respect reduced motion.

Keep DurHack 11 directly before HackSheffield 10. The jigsaw solver and flight search are separate projects. Use the solver's actual puzzle pieces and link to the unmodified interface screenshot. Show Boatfolio as the previous portfolio.

Both Earths share an idle rotation rate. Allow continuous rotation across the poles, including on the Moon. Light every body from the central Sun. Trigger the collision at midnight UTC on 1 January, using the actual length of the calendar year. Restore the far positions after the explosion.
