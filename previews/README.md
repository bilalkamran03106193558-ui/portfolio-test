# Portfolio — hover video previews

YouTube previews request muted autoplay. Public Google Drive files first try browser-native muted playback using the normal download URL; if the browser or Drive does not provide playable video, an inline Drive player is displayed. Drive may require pressing Play. No private-file access or permission bypass is attempted.

For reliable automatic previews, upload short H.264 MP4 clips (5–12 seconds) into this folder and map each original ID in `previews.js`. The full-video links remain unchanged.

Example: 
```js
window.BK_PREVIEWS = { "7D4fKCPLExk": "previews/long-form-01.mp4" };
```
