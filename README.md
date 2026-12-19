# MovieHub

[Try the demo](https://moviehub-watchlist-demo.amusedberet32.chatgpt.site) · No sign-in required. Refresh the page to reset the watchlist.

We built MovieHub for our Web Development course (1IK163) at Linnaeus University. It’s a watchlist where you can save a film for later, leave it unrated or give it one to five stars. We used Angular, TypeScript, RxJS and Angular Material.

![Watchlist with rated and unrated movies](docs/watchlist.png)

## Who worked on what

We shared the work on the movie screens.

- **Liam** worked on the movie model, watchlist, ratings and Angular Material forms. He also handled reading and writing movie data in Firestore.
- **Olle** worked on authentication, routing, visual design, the TMDB integration and live updates.

This portfolio repo starts with the demo version. The original group project’s commit history is separate.

## Why the demo uses icons instead of posters

In the original app, we used [The Movie Database (TMDB) API](https://developer.themoviedb.org/) to search by title. When you picked a film, MovieHub filled in its title, release year and genre. If TMDB had a poster, we showed it on the watchlist card.

The public demo works offline, so it searches two sample films and uses a movie icon in place of the poster. You can still run [the TMDB integration](live/tmdb.service.ts) locally with your own read token.

## Run the demo locally

Use Node.js 24.x (24.15 or later) and npm 11. Run these commands in the folder containing `package.json`.

```sh
npm ci
npm start
```

Open [the watchlist](http://localhost:4200) and rate *Spirited Away*. Choose **Add Movie** and search for *Interstellar* or *Moonrise Kingdom*, or enter a film yourself. You can save, rate or delete it. The demo keeps changes in memory for the sample session, so refreshing brings back the original three films.

[Preview the add-movie form](docs/add-movie.png)

To share a copy, run `npm run offline`. It creates a single file, `dist/MovieHub.html`. Neither demo command loads the live configuration into the app.

## Live mode

Live mode uses Firebase email and password sign-in. Each user has a separate watchlist in Cloud Firestore. You can add films manually or enable TMDB search through the local Node server.

<details>
<summary>Set up Firebase and optional TMDB search</summary>

Use the same Node.js and npm versions as the demo. Run `npm ci` in the project root if you haven’t already.

1. Create a separate Firebase project for local development and register a web app. Keep the original course project separate. Enable email/password sign-in and create a Firestore database.
2. Review [firestore.rules](firestore.rules) and apply the rules in the Firebase console before using the app. Keeping the file in the repo doesn’t activate them. The rules restrict each movie document to its owner. After creation, the owner can only edit the rating.
3. Copy `.env.example` to `.env` in the project root. Fill in the four `FIREBASE` fields from the public web app configuration. Anyone using the app can inspect these values in the browser. Never use an Admin SDK key or service account.
4. For search, set `TMDB_READ_TOKEN` to your TMDB API Read Access Token without the `Bearer` prefix. Leave it empty for manual entry only. Keep `.env` out of Git and any archives you share.
5. Run `npm run live` and open [127.0.0.1:4300](http://127.0.0.1:4300). Register a test user, add a film and reload the page. Sign out and try a second account to check that each user sees their own list.

The [local server](server/live.mjs) serves the live build, exposes only the four approved Firebase web settings and provides one movie search endpoint. It sends the read token only to TMDB. Poster images load directly from TMDB.

The server stops if required Firebase settings are missing. Restart it after editing the settings. It listens on the loopback interface for local development. Keep it off public tunnels and don’t publish the search endpoint.

</details>

## How the two versions work

Both versions use the same [watchlist](src/app/components/watchlist/watchlist.ts) and [add-movie form](src/app/components/add-movie/add-movie.ts). At build time, [angular.json](angular.json) selects either the [in-memory list](src/app/services/movie.service.ts) or the [Firestore listener](live/movie.service.ts).

In live mode, the [route guard](live/app.routes.ts) waits for Firebase to restore the session. Firestore checks ownership independently of which page the user opens.

<details>
<summary>Run the tests and check both builds</summary>

```sh
npm test -- --watch=false
npm run test:server
npm run offline
npm run build:live
```

The live build compiles without credentials. Calling the live services requires the setup above.

To test the Firestore rules, install the Firebase CLI and a compatible Java runtime, then run this command from the project root.

```sh
firebase emulators:exec --project demo-portfolio --only auth,firestore "node scripts/test-firestore.mjs"
```

The script uses local anonymous sessions to check ownership, invalid ratings and isolation between accounts. It runs without a real Firebase project.

</details>

This product uses the TMDB API but is not endorsed or certified by TMDB.
