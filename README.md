# StreamView PWA prototype

A standalone installable iPhone web app. It does not remove ads served by YouTube. Google account login, subscriptions, and playlists are NOT implemented in this prototype.

## Run locally
`python3 -m http.server 8080` then visit http://localhost:8080. On iPhone, host these files on HTTPS (e.g. GitHub Pages or Netlify), open the HTTPS URL in Safari, then Share > Add to Home Screen.

## YouTube search
Without an API key, searching opens the YouTube results page. For in-app search, create a YouTube Data API v3 browser key, restrict it to the deployment domain, and enter it in Settings. The player uses YouTube's embedded player and may show YouTube advertising.

## Testing
Static syntax checks can be performed with `node --check app.js` and `node --check sw.js`. Real device testing and Google sign-in remain pending. This is not an App Store build.
