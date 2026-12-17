# ShowMe Studio 1.0.0 verification


Run npm run verify:release from the toolkit after dependency and browser installation. This includes the editor, extension, MCP, printing, local app, colors, motion and 25-step checks. Print tests intercept the browser print request and independently render an A4 PDF. They do not operate a physical printer. Native sharing prompts, physical devices and printer behavior should be checked separately.
