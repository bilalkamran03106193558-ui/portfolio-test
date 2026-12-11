# Portfolio — video previews

The site uses YouTube muted autoplay on hover and Google Drive inline previews. Google Drive controls playback inside its cross-origin iframe and may require a click.

For reliable muted hover playback, upload short MP4 clips (H.264 video, preferably 5–12 seconds, optimized for the web) to this folder. Add the original video ID and relative path to `previews.js` in the repository root. The site automatically uses the MP4 in place of the iframe for that project. Full-video links remain unchanged.

Example:
```js
window.BK_PREVIEWS = {
  "7D4fKCPLExk": "previews/long-form-01.mp4"
};
```
