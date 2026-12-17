# Owner catalog console

Use Node 22.18+ and GitHub CLI from the project root on a private computer. Sign in with the repository owner's GitHub account using `gh auth login --web`. Credentials stay in the GitHub CLI credential store. Do not put secrets, contracts, personal information or unreleased work into the public repository. This CLI has no HTTP listener. The PWA only reads public HTTPS records after a manual catalog refresh.

1. Run `node admin/owner.mjs pull ../review.json` with a new private path. The console checks the authenticated GitHub login, repository owner and administrator flag. File mode is 0600.
2. Edit the local rows array in a JSON editor. Add or modify a record, setting status to `review`. Never change the file SHA. Keep private rights evidence outside this file. Include only a public evidence reference.
3. Inspect with `node admin/owner.mjs queue ../review.json` and `node admin/owner.mjs review ../review.json ext-id`. Check the actual edition, permission scope, attribution, identity and channel independently. A schema check cannot prove rights.
4. Publish only reviewed IDs using `node admin/owner.mjs publish ../review.json ext-id`. Remove a published record with `node admin/owner.mjs remove ../review.json ext-id`. These are explicit writes to the noor-catalog branch. Resolve stale revisions by pulling a new private file and reconciling. No branch merge or Netlify deployment is needed. GitHub's public CDN may cache the old response for several minutes.

All records require id (ext- plus lowercase letters, digits or hyphens), type, title, source (HTTPS), attribution, verification date in verified (YYYY-MM-DD), evidence, status and license (CC0, CC BY 4.0, CC BY-SA 4.0, public domain, permission or link only).

- book accepts authorId, category, scope and chapters containing title/text pairs. Use link only for an external reference. Personal JSON import uses title, author and chapters.
- author accepts bio. reciter requires country and official HTTPS channel. Biography, portrait and channel use require independent review.
- audio uses URL in url, download boolean, artistId, category, release and occasion. Only authorize HTTPS playback with explicit rights. Use the exact Arabic labels in the player. album uses artistId and release.
- category and occasion use title as the filter value. featured and latest direct users to a reviewed source.
- The hosted index currently fits one GitHub Contents request (950 KB cap). Keep large licensed books and recordings outside the index until pagination and asset hosting are provisioned. No automated feeds. Manual updates only. Removal does not revoke copies already saved offline.

GitHub repository permissions remain the server-side write boundary. Keep the owner as sole branch writer and review collaborator permissions before granting access. No branch protection settings were changed. The queue is private and local, never checked into git.

## Local visual dashboard

From the project root, use Python 3.10+, Node 22.18+, curl and the owner's authenticated GitHub CLI. Run on a private computer. Never start a public tunnel to this console.

    mkdir -m 700 ../noor-review
    python3 -B admin/dashboard.py ../noor-review/catalog.json

Open the printed private loopback URL on the same computer. Keep the fragment secret. Stop with Ctrl+C. Sessions expire after one hour. The public website cannot authenticate or publish. The local server checks the existing GitHub owner/admin guard before starting and the CLI checks again on publication. All API calls require an exact loopback host, same origin and a random session token. No GitHub token is sent to the browser. Use one instance per queue. Restart for a fresh URL.

Select a source to check its response, or use the Sistani RSS or Wikisource search adapter to stage results. Optional automatic checks run every 30 minutes with the console open. HTTP 405, rate limiting, geo restrictions and redirects require manual inspection. Health alone never proves permission. Monitor requests are limited to listed public HTTPS hosts. Unlisted URLs require manual review. No automatic publishing. Check the original, identity, rights, public evidence and date. Private correspondence must never enter a public record. Use permissions-ar.md as unsent drafts.

Create or edit records in the form. Save first, inspect the saved version, then approve that individual record with the separate confirmation. An edited published record stays live until replaced. Discard only affects local review. Pull into a fresh file to recover the live version. Publishing writes to noor-catalog, which clients refresh in the library. The bundled static snapshot is maintained in Git separately. Link-only audio appears in the artist directory. For official players use an audio row, canonical watch URL, provider, explicit permission evidence and download disabled. Only verified HTTPS hosts and supported URL forms pass the player allowlist. Do not enter extracted stream URLs. Use the exact Arabic category labels for the player. Provider endpoints and new integration types require a reviewed code change.
