# ShowMe Studio 1.0.0

GitHub release · v1.0.0

## Pick a starting point

- Open Studio.html in desktop Chrome for offline editing. Start blank or use the bundled example.
- Extract ShowMe-Chrome-1.0.0.zip. In chrome://extensions enable Developer mode and load the folder containing manifest.json. Record a synthetic single-page demo with the toolbar button.
- Extract ShowMe-Toolkit-1.0.0.zip for Node.js 22+, CLI and stdio MCP. See SETUP.md.

## What ships
English and Traditional Chinese editing, manual masks, editable drafts, PNG/JPEG/WebP import, six themes and custom colors, per-step timing, three aspect ratios and silent GIF/WebM/MP4 exports. HTML guides are self-contained. Keep README.md with its images folder. MP4 needs H.264 encoding support.

This build fixes an issue where a new window could display the guide without requesting print. Print now waits for decoded images and fonts. The toolbar includes 16, 32, 48 and 128 px icons.

## Upgrade and rollback
Save and check a .showme.json draft **before** reloading or changing the extension. Keep the previous installation folder and an unchanged copy of the draft. A new unpacked directory can create a separate extension. Disable the old copy, load the new one, open the draft, verify images, text, masks, theme and timing. If it fails, disable the new copy, restore the old extension and reopen the backup. A guide ZIP is not an editable draft.

## Limits
Only the visible viewport of one browser page is recorded. Page navigation ends recording. Fast clicks may lose screenshots. Up to 25 steps and 8 MB per portable draft. The offline editor holds edits in memory. Synthetic demonstrations only. Review every frame before sharing. Masking does not change old downloads.

## Release verification
From a clean toolkit directory run npm ci, npm run browser, then npm run verify:release. The long suite uses Chrome for Testing and requires H.264 support. It creates temporary local outputs. Run npm run bundle to stage redistributable files in release-out. No upload is performed.

See DISTRIBUTION.md and SECURITY.md. The extension is provided as an unpacked ZIP, not a Chrome Web Store listing.
