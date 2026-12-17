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
