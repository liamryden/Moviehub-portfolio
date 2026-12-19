# MovieHub

**[Try the demo](https://moviehub-watchlist-demo.amusedberet32.chatgpt.site)** · No sign-in required. Refresh to reset the sample watchlist.

A movie watchlist built with Angular, TypeScript, RxJS and Angular Material. Save a film for later, leave it unrated or give it one to five stars.

### Movie search and posters

In the original project, we used [The Movie Database (TMDB) API](https://developer.themoviedb.org/) to search for films by title. Selecting a result automatically filled in the title, release year and genre. When a poster was available, MovieHub loaded it from TMDB and displayed it on the film’s watchlist card.

You can still try [the TMDB integration](live/tmdb.service.ts) in Live mode with your own TMDB read token. **The public demo runs offline**, so it searches two sample titles and shows a movie icon in place of each poster.

![Watchlist with rated and unrated movies](docs/watchlist.png)

## Two ways to run MovieHub

| | Demo (default) | Live (local development) |
| --- | --- | --- |
| Start | `npm start` | `npm run live` after setup |
| Viewer | Sample session | Firebase email and password |
| Storage | In memory until reload | Cloud Firestore with owner rules |
| Search | Two sample titles | TMDB via the local Node server |
| Configuration | None | A separate Firebase project and optional TMDB read token |

### Try the demo

Use Node.js 24.15+ within the 24.x line and npm 11. Run these commands in the directory containing package.json.

```sh
npm ci
npm start
```

Open [the watchlist](http://localhost:4200). Rate *Spirited Away*, then choose **Add Movie**. Search for *Interstellar* or *Moonrise Kingdom*, or type in a film yourself. Save, rate or delete it. Refresh to restore the initial three films.

[See the add-movie form](docs/add-movie.png)

Run `npm run offline` to produce a single self-contained file at `dist/MovieHub.html`. This is the version to share for a preview. Neither demo command reads the live configuration into the app.

### Run locally with Firebase and TMDB

1. Create a separate Firebase web project. Enable email/password sign-in and create a Firestore database. Do not reuse the original course project.
2. Review [firestore.rules](firestore.rules) and apply them to the new database from the Firebase console before using the app. A file in this repo does not activate the rules. They restrict documents in the movies collection to their owner and permit only rating changes after creation.
3. Copy `.env.example` to `.env` in the project root. Fill the four FIREBASE fields using the public web app configuration. Never use an Admin SDK key or service account. Browser users can inspect this web configuration at runtime.
4. For search, set TMDB_READ_TOKEN to your TMDB API Read Access Token without a Bearer prefix. Leave it empty to use manual entry only. Keep the local file out of Git and out of shared archives.
5. Run `npm run live` and open [127.0.0.1:4300](http://127.0.0.1:4300). Register a test user. Add a film, reload, then sign out. A different user should see a separate list.

The [local server](server/live.mjs) serves the live build, four allowlisted Firebase web fields and one movie-search endpoint. It sends TMDB authorization upstream only. Poster images load from TMDB. Missing Firebase settings stop the server. Restart it after editing settings. The server binds to loopback for local development. Do not expose it through a public tunnel or host its search endpoint publicly.

### How the modes share code

Both modes use the same [watchlist](src/app/components/watchlist/watchlist.ts) and [add-movie form](src/app/components/add-movie/add-movie.ts). Angular switches implementations at build time in [angular.json](angular.json). Compare the [in-memory list](src/app/services/movie.service.ts) to the [Firestore listener](live/movie.service.ts). The live [route guard](live/app.routes.ts) waits for the restored session. Firestore rules enforce ownership independently of navigation.

### Verification

```sh
npm test -- --watch=false
npm run test:server
npm run offline
npm run build:live
```

The live build compiles without credentials. Live service calls require setup. With Firebase CLI and a compatible Java runtime, run the isolated rules checks from this folder:

```sh
firebase emulators:exec --project demo-portfolio --only auth,firestore "node scripts/test-firestore.mjs"
```

The emulator script uses local anonymous sessions to check ownership, invalid ratings and cross-account isolation without a real Firebase project.

This product uses the TMDB API but is not endorsed or certified by TMDB.

## Credits

Adapted from a group project for Web Development (1IK163) at Linnaeus University. Liam worked on the movie model, watchlist, Firestore operations, ratings and Angular Material forms. Olle worked on authentication, routing, visual design, TMDB integration and live updates. Both contributed to the movie screens. This repository starts with the demo edition and does not include the original project's commit history.
