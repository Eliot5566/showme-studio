# Contributing to ShowMe Studio

Use Node.js 22 and a clean working folder. Install the pinned dependencies with npm ci and install Chrome for Testing with npm run browser. No API key is required.

The extension/ folder owns the renderer. Edit those files, then run npm run build to regenerate Studio.html. The CLI serves the same files through a private Playwright route. The MCP server launches the CLI in a new directory per job.

| Change | Local check |
| --- | --- |
| Editor, imports, drafts, translations or timeline | npm run test:editor |
| Recording, tab switching or retakes | npm run test:chrome |
| Agent tools | npm test |
| Local app capture | node verify.mjs |
| Rendering | node test-motion.mjs |
| Full 25-step run | node stress.mjs |

Use a synthetic example and describe what the user sees before and after your change. Keep personal screenshots, generated drafts, environment files and test folders out of commits. Test both English and Traditional Chinese. The optional GitHub Actions workflow runs only on manual dispatch.

Check DISTRIBUTION.md for current terms. Do not submit third-party assets without the right to distribute them.

For a release candidate run npm run verify after dependency and browser setup. For focused changes, run the relevant checks above. Acceptance depends on observed behavior and remaining risks.
