# ClipDeck · Video publishing assistant for Chinese social platforms

Manage videos and prepare posts for **Bilibili, Douyin, Xiaohongshu (REDnote) and Kuaishou**. Import footage in batches, extract a shared cover frame, customize captions and hashtags, plan posts on a calendar and export a CSV publishing log.

ClipDeck runs locally in Chrome or Edge. The interface is in Simplified Chinese. Final publication stays in your hands.

**[Download extension](https://github.com/8SH-str/ClipDeck/releases/latest/download/ClipDeck-extension.zip)** · **[Download offline HTML](https://github.com/8SH-str/ClipDeck/releases/latest/download/ClipDeck.html)** · [中文说明](README.md) · [Privacy](PRIVACY.md) · [Contributing](CONTRIBUTING.md)

![Local video library](docs/library.png)

## Quick start

1. Extract the extension ZIP to a permanent folder.
2. Open `chrome://extensions` or `edge://extensions`, enable developer mode and choose **Load unpacked**. Select the folder containing `manifest.json`.
3. Click the toolbar icon. Open a built-in sample or drag in one or more videos. Save to keep changes in this browser profile.

For the web edition, download and open `ClipDeck.html` and upload manually. When opened as a file, click a sample to download it, then drag it back into the workspace. Running `node tools/standalone.cjs` with Node 22+ generates a self-contained HTML file with embedded samples. Web and extension libraries are separate.

## Publishing workflow

- Edit the title, description, hashtags and planned local time for each target. Syncing text updates other drafts only. Capture the current frame or provide a separate cover image.
- In the extension, open the desired submission page, check your login and switch back. Use the send button, confirm the target and grant access to that creator site if prompted. **The website can start uploading immediately.** The experimental adapter looks for a single compatible file input and empty text fields. Check the upload, cover, tags and visibility before you manually publish.
- Record the outcome and link yourself. Calendar entries are planning aids. No automatic scheduling, posting or account polling takes place.
- If the page has changed or the upload control is unsupported, inspect the page before retrying. Use the ZIP export and copy buttons to continue manually. The handoff was tested against simulated forms only.

![Per-platform editor](docs/editor.png)

## Limits

Use a current Chromium desktop browser (manifest minimum 106). Preview support depends on codecs. Keep your originals. Removing the extension, clearing browser data or moving the unpacked folder can make stored files inaccessible. ZIP32 archives must be smaller than approximately 4 GiB. For larger videos, export text separately. Exports are for handoff and archival use, with no automatic restore.

No remote service, analytics or third-party runtime packages. See [test instructions](CONTRIBUTING.md). Code and original samples are available under the [MIT license](LICENSE). All platform names and trademarks belong to their respective owners. This is an independent project.
