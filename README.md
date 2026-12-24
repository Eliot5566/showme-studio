# ShowMe Studio

[**Try the editor**](https://eliot5566.github.io/showme-studio/Studio.html) · [Website](https://eliot5566.github.io/showme-studio/) · [繁體中文](https://eliot5566.github.io/showme-studio/zh-TW.html) · [Chrome ZIP](https://github.com/Eliot5566/showme-studio/releases/download/v1.0.0/ShowMe-Chrome-1.0.0.zip) · [v1.0.0 downloads](https://github.com/Eliot5566/showme-studio/releases/tag/v1.0.0)

**Record one browser workflow. Publish a guide, README, GIF and video.**

**Three-minute challenge** · [Open the sample](https://eliot5566.github.io/showme-studio/Studio.html), rename it and export a GIF. [Tell us where you got stuck · 三分鐘試用回饋](https://github.com/Eliot5566/showme-studio/issues/1)

![ShowMe Studio recording a three-step timer walkthrough](examples/demo.gif)

Try the included **Studio.html** in desktop Chrome. No account, installation or network connection is needed to build a guide from images. Select **New guide**, drop PNG, JPEG or WebP images, then drag thumbnails to reorder. Edit a caption, pick a color and open Export. Check the images and text, then choose Motion studio to render a clip. Save a draft before refreshing.

<details>
<summary>Update a README walkthrough when one instruction changes</summary>

[Open the timer sample](https://eliot5566.github.io/showme-studio/Studio.html?lang=en) and edit the caption above the first screenshot.

| Before | After |
| --- | --- |
| Choose a 25-minute focus session | Set the focus timer to 25 minutes |

Keep the other two steps. Select **Export**, review all three steps and tick the checkbox. Choose **Download ZIP** for the revised README and images. Open **Motion studio** and choose **GIF** to refresh the animation. Save a draft so you can make the next edit without starting over.

![Updated timer walkthrough with the new first caption](examples/updated-guide.gif)

</details>

| Start here | What you can do |
| --- | --- |
| [Chrome extension](extension/README.md) | Record one page, mask details and edit screenshots |
| [CLI and MCP setup](SETUP.md) | Automate a local demo with Playwright |
| [Portrait example](examples/portrait.json) | Export a vertical video with a close-up of each click |

## Export your first GIF

1. Open the sample in desktop Chrome and change the title.
2. Choose **Export**, review all screenshots and captions, then tick the review checkbox.
3. Open **Motion studio**, select **GIF** and keep the tab visible until the download finishes. Open the file to check the result.
4. To keep an editable copy, use **Save draft** before closing. A GIF cannot restore your steps.

## One download from the updated web editor

Choose **Analyze all steps** to scan a sequence in the hosted editor. The review compares neighboring screenshots and prioritizes labels near captured clicks. If a local browser language model is already available, it can rank recognized labels. It cannot run actions. Existing captions stay in place unless you edit them. Check each mask individually. Review text-only steps by hand.

The ZIP includes a printable **handbook.html** with a linked contents page. Extract it alongside the images directory. The hosted editor selects H.264/AAC MP4 where supported. Switch to WebM if recording fails.

Choose **Use my screenshots** to replace the untouched sample, or **Try the example** to edit its first caption. Use **Next step** to move between captions. Select **Review & export**, check each screenshot and caption, and tick the review box. **Download guide + GIF + video** creates a ZIP with HTML, Markdown, JPEGs, GIF, SRT and MP4 or WebM. Stay on the tab. Optionally choose a narration file up to 25 MB first. Its duration must fit the timeline. Audio is used only in the combined export, and is not saved in editable drafts.

The text review hint checks common email, Taiwan mobile and password patterns in the title and captions. It does not scan images or redact anything. Always review the actual files.

### Suggest captions and mask private lines

In the hosted editor, choose **Scan image** under a screenshot. The first scan fetches about 9 MB of verified Tesseract.js assets from jsDelivr. Recognition runs locally in English and Traditional Chinese. Suggestions use recognized labels and recorded click coordinates when present. Choose a suggestion and confirm to replace a caption.

Orange outlines flag possible matches such as emails, Taiwan phone numbers or password labels. They are **not** redactions. Check the whole screenshot, then use **Mask outlined lines** to permanently cover those rows in the current step or use manual masking. OCR can miss text and flag unrelated rows. Previous exports remain unchanged.

### Narrate in the browser

[Try English narration](https://eliot5566.github.io/showme-studio/Studio.html?example=invoice&lang=en&narrate=en) · [試做中文旁白影片](https://eliot5566.github.io/showme-studio/Studio.html?example=invoice&lang=zh-TW&narrate=zh)

The invoice example opens with three editable screenshots. Review each step, confirm the privacy check under Export, then choose a speaking speed and generate the bundle. Slower speech may extend the video.

- **Analyze all steps** suggests a title for common tasks such as downloading an invoice. Review the proposed goal before selecting it. The original title stays selected by default.
- **Voiceover and subtitles** under each step lets you write a separate spoken line (up to 110 characters). Automatic narration and SRT use that line. The screen, GIF and handbook retain the short caption. Saved drafts include the spoken text.
- Under **Export**, choose Classic, Midnight demo or Paper tutorial for video and GIF. The style applies to the current session. If Chrome reports a recording stall, keep the tab visible and close other intensive tasks.

On the hosted editor, choose a language under Video narration, review each step and click Generate guide + GIF + narrated video. The first export fetches about 93 MB of verified voice assets from jsDelivr and Hugging Face. Text and images stay local. Narration follows your captions and extends the timeline as needed. Use the combined ZIP, not the individual silent movie controls. [Voice models and privacy](https://eliot5566.github.io/showme-studio/voice-info.html).

### Windows narration preview (current source checkout)

Install Node.js 22, PowerShell 7 with System.Speech and a Windows desktop voice for en-US or zh-TW. Run npm ci and npm run browser. Review your saved draft locally, then run:

~~~sh
node narrate.mjs walkthrough.showme.json narrated.zip --reviewed
~~~

Speech is synthesized locally. Use short captions that can be read within five seconds. The command replaces per-step timing for this export only and refuses to overwrite a ZIP. Choose a trusted draft. This preview is separate from the v1.0.0 release.

## Match your brand

Choose Iris, Midnight, Apricot, Mint, Lagoon or Berry. The color picker creates a gradient from your own color. HTML and motion exports share the palette. The Markdown keeps its native styling.

In a flow or MCP request, set style to iris, ink, sand, mint, lagoon, berry or a six-digit hex string such as `#5034cf`. The CLI saves editable drafts under 8 MB. Open these in Studio.html or the extension to make changes.

## Try the example

Install Node.js 22+ and run these commands from the extracted toolkit.

~~~sh
npm ci
npm run browser
npm run demo
~~~

Open showme-output/guide.html. The output directory must be new. To run again, use node cli.mjs examples/digest.json another-folder.

## Choose a workflow

- **Chrome 116+** — Load extension/ as an unpacked extension. Read [capture instructions](extension/README.md). One page per session, up to 25 steps. Navigation ends capture.
- **Playwright CLI** — Edit [a three-step flow](examples/digest.json) for your local test application. Images are captured before clicks. Each selector triggers a real click.
- **MCP** — Run node config.mjs and follow [setup instructions](SETUP.md). Start with the built-in demo.

## Privacy and limitations

Use synthetic data. Screenshots can contain sensitive information even when typing is skipped. Review every frame, title and caption before sharing. MCP preview sends image data to the connected client. CLI and MCP drafts persist on disk. Motion interpolates a pointer from recorded coordinates and does not record continuous video.

## Checks

Run npm test for MCP, node verify.mjs for local HTTP, and node test-popup.cjs for the Chrome popup using the original manifest. Test runs create new local folders. The shipping manifest requests activeTab, scripting and storage only.

Chrome for Testing exercises toolbar grants. The manual tab picker still needs a usability check. See [release notes](RELEASE.md).
## Browser capture limits
The recorder discards pending captures when the browser changes tabs or begins navigating. Concurrent tab activity can drop a step. Check the guide before exporting. See [QA.md](QA.md) for test scope and the local practice server.

## Portable drafts

The CLI also generates walkthrough.showme.json when the draft fits in 8 MB. Import it from an empty Chrome Studio using Open draft. To try without recording, use examples/sample.showme.json. Review the full file locally before sharing. A draft contains captions, embedded JPEGs and optional click coordinates. No encryption is applied. Save draft writes a new file. Later edits and masks cannot change older files.

Run node test-draft.mjs to test invalid input handling and a two-session round trip. Run node test-switch.cjs to check a mid-capture switch. Both browser tests use the original extension permissions.
## Motion Studio
Choose 16:9 (1280×720), 1:1 (960×960) or 9:16 (720×1280). GIF uses half the width and height. Choose a browser frame or minimal layout. Portrait steps with click coordinates show both the full page and a detail crop. All animations are silent. Keep the tab visible throughout recording. H.264 MP4 requires browser encoder support. Try WebM if unavailable.

The CLI and MCP accept ratio (wide, square, tall), frame (browser, plain), and mp4 (boolean). Defaults are wide, browser and false. For example run node cli.mjs examples/portrait.json vertical-output. MP4 is an extra file alongside WebM. Run node test-motion.mjs to export and decode samples in Chrome for Testing.


## Build your own walkthrough
Use New guide to clear the sample. Add up to 25 steps. Images are converted to JPEG, composited onto white and resized to a maximum long edge of 1440 pixels. The limit per input image is 20 MB. Drafts are limited to 8 MB. Save before closing. Use Open draft to resume locally.

Each step can use the default duration or a fixed 1–5 seconds. Auto motion uses the recorded pointer when available. Zoom only hides the pointer. Still frame keeps the image fixed. Choose a timeline segment or scrub the slider to inspect the preview. Export always starts from the beginning. The global duration control only affects steps without an override.

CLI example: node cli.mjs examples/timed.json timed-output. Per-step duration is an integer from 1 to 5. Set effect to still or zoom, or omit it for automatic motion.

See [contributing](CONTRIBUTING.md), [security reporting](SECURITY.md) and [distribution status](DISTRIBUTION.md).
## Editor checks
Run node test-summary.mjs to verify one-step undo, duration, byte counts and the offline unsaved edit warning. Run node benchmark.mjs to measure a synthetic GIF workload. This is an encoder buffer measurement, not a profile of browser memory.
## Release documentation
See [release notes and rollback](RELEASE.md), [privacy](PRIVACY.md) and [distribution terms](DISTRIBUTION.md).
