# Profile activity

A small Cloudflare Worker that draws two pictures for the [profile README](https://github.com/suneater003):

| Address | Picture | Data |
|---|---|---|
| `/views.svg` | Profile views for each of the last 365 days | Counted by this Worker |
| `/contributions.svg` | GitHub contributions for each of the last twelve calendar months | GitHub's GraphQL API |

Add `?theme=dark` or `?theme=light`. There are no packages to install: the code is plain JavaScript.

## What the view count means

It is an approximate number of page loads. It is **not** a number of people, and it says nothing about who they were.

- **Too low:** GitHub shows README pictures through its own image proxy. The Worker asks the proxy not to keep a copy, but a cached picture, an image blocker or a picture that never loads is not counted.
- **Too high:** reloading the page counts again, and so do your own visits.
- **Can be faked:** the Worker counts only requests that name GitHub's proxy, at most 60 a minute. That keeps out ordinary bots, but someone determined could imitate the proxy.
- **Starts at zero:** counting begins the day the database is created. Earlier days are drawn as dots, not as zeros, because nobody counted them. Days run from midnight to midnight UTC.

## What is stored

One row per day: the date and a number. The Worker never reads or stores an address, a browser, a location or a referrer. GitHub's proxy hides the reader before the request arrives.

## What the contribution numbers mean

- The total and the months come from GitHub's `contributionsCollection`. The months always add up to the total.
- **Contributions are not commits.** GitHub also counts issues, pull requests, reviews and new repositories. The line under the title gives the public commits separately.
- **Private contributions** are included only because the account chooses to show them. GitHub gives their number, not what they were, so they are never labelled as commits.
- Profile views are never added to contributions.
- GitHub is asked once an hour, and a drawn picture may be kept for 30 minutes, so a new contribution normally shows within an hour and a half. If an answer is missing or incomplete, the last good one stays, with its date.

To see how the last refresh went:

```bash
npx wrangler d1 execute profile-activity --remote --command "SELECT value FROM facts WHERE name='last_refresh'"
```

`GitHub answered 401` there means the token has expired. Make a new one and repeat step 4 below.

## Set it up

You need a free Cloudflare account and a GitHub token.

1. Create a [fine-grained token](https://github.com/settings/personal-access-tokens) with public, read-only access and no extra permissions. Note when it expires.
2. Copy `wrangler.example.jsonc` to `wrangler.jsonc`.
3. Create the database, then put its ID into `wrangler.jsonc`:

   ```bash
   npx wrangler login
   npx wrangler d1 create profile-activity
   npx wrangler d1 execute profile-activity --remote --file schema.sql
   ```

4. Publish the Worker and give it the token. The command asks for the token, so it never lands in a file:

   ```bash
   npx wrangler deploy
   npx wrangler secret put GITHUB_TOKEN
   ```

The contribution picture appears after the next scheduled refresh, within an hour.

## Test it

Needs Node.js 22.5 or newer.

```bash
node test/run.mjs
```

The tests run the whole Worker against an in-memory SQLite database and replay a saved copy of GitHub's public figures.

## Hover details

Every day and month has a tooltip with its date and number. Browsers don't show tooltips inside a README picture, so they appear only when the picture is opened on its own.

## Credits

Titles use [Caveat Brush](https://github.com/google/fonts/tree/main/ofl/caveatbrush) and the large figures use [Archivo](https://github.com/Omnibus-Type/Archivo), both under the SIL Open Font License ([Caveat Brush](../art/fonts/CaveatBrush-OFL.txt), [Archivo](../art/fonts/OFL.txt)).
