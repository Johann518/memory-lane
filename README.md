# Group-4-Final-Project

Memory Lane

Welcome to Memory Lane, an image uploading/sharing site for parents to share
images of their family to be stored remotely on a server. Images are sorted
by the user into Albums. Albums can be shared to other users with Album-Keys. Album-Keys are asswords which are required to access other users' Albums. Users must make make Usernames and Passwords for their 
Memory Lane Accounts — this ensures that User's photos are secure and protected
from strangers. 

Memory Lane should use Next.JS
Memory Lane has a homepage with profiles. In the profiles users can upload pictures and notes to go along with them. We want a timeline feature within profiles to be able to see a timeline of the person the profile is about, from when they were young, to the present. We also want to implement a custom slideshow generation feature using profiles. Users can input a URL link and password to view another user's photo profile. On the homepage, there should be a button to log in, and a button to sign up if the user does not have an account.


This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Dependencies: 
        npm install react-router-dom
        npm install styled-components
        npm install react-icons
        npm install date-fns
        npm install sharp

## Getting Started

First, either move an existing database file named `lux.sqlite` into the project
root directory, or create an empty database using 

    $ sqlite3 lux.sqlite < migrations/init.sql

or `$ python migrations/init_db.py`.

Next, store a session secret key in `.env`. For example, by using `openssl`:

    $ echo "SESSION_SECRET=$(openssl rand -base64 32)" > .env

To save keystrokes the above can be done with `$ ./util/secrets.sh .`.

To enable the NEXT.JS helper UI, set devIndicators: true in your next.config.mjs file.

Then, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.


```

For some of our more impressive feats, take a look at the page layouts under src/app. Also migrations folder holds the SQL layout for our template which shows the structure of our database clearly.

memory-lane
├─ .next
│  ├─ app-build-manifest.json
│  ├─ build
│  │  └─ chunks
│  │     └─ ...
│  ├─ build-manifest.json
│  ├─ cache
│  │  └─ .rscinfo
│  ├─ fallback-build-manifest.json
│  ├─ package.json
│  ├─ server
│  │  ├─ app
│  │  │  ├─ _not-found
│  │  │  │  ├─ page
│  │  │  │  │  └─ ...
│  │  │  │  ├─ page.js
│  │  │  │  ├─ page.js.map
│  │  │  │  └─ page_client-reference-manifest.js
│  │  │  ├─ api
│  │  │  │  ├─ album-images
│  │  │  │  │  ├─ route
│  │  │  │  │  │  └─ ...
│  │  │  │  │  ├─ route.js
│  │  │  │  │  ├─ route.js.map
│  │  │  │  │  └─ route_client-reference-manifest.js
│  │  │  │  ├─ create-profile
│  │  │  │  │  ├─ route
│  │  │  │  │  │  └─ ...
│  │  │  │  │  ├─ route.js
│  │  │  │  │  ├─ route.js.map
│  │  │  │  │  └─ route_client-reference-manifest.js
│  │  │  │  ├─ profiles
│  │  │  │  │  ├─ [id]
│  │  │  │  │  │  ├─ route
│  │  │  │  │  │  │  └─ ...
│  │  │  │  │  │  ├─ route.js
│  │  │  │  │  │  ├─ route.js.map
│  │  │  │  │  │  └─ route_client-reference-manifest.js
│  │  │  │  │  ├─ route
│  │  │  │  │  │  └─ ...
│  │  │  │  │  ├─ route.js
│  │  │  │  │  ├─ route.js.map
│  │  │  │  │  └─ route_client-reference-manifest.js
│  │  │  │  └─ users
│  │  │  │     ├─ login
│  │  │  │     │  ├─ route
│  │  │  │     │  │  └─ ...
│  │  │  │     │  ├─ route.js
│  │  │  │     │  ├─ route.js.map
│  │  │  │     │  └─ route_client-reference-manifest.js
│  │  │  │     ├─ route
│  │  │  │     │  └─ ...
│  │  │  │     ├─ route.js
│  │  │  │     ├─ route.js.map
│  │  │  │     └─ route_client-reference-manifest.js
│  │  │  ├─ favicon.ico
│  │  │  │  ├─ route
│  │  │  │  │  └─ ...
│  │  │  │  ├─ route.js
│  │  │  │  ├─ route.js.map
│  │  │  │  └─ route_client-reference-manifest.js
│  │  │  ├─ login
│  │  │  │  ├─ page
│  │  │  │  │  └─ ...
│  │  │  │  ├─ page.js
│  │  │  │  ├─ page.js.map
│  │  │  │  └─ page_client-reference-manifest.js
│  │  │  ├─ page
│  │  │  │  └─ ...
│  │  │  ├─ page.js
│  │  │  ├─ page.js.map
│  │  │  ├─ page_client-reference-manifest.js
│  │  │  └─ user
│  │  │     └─ [userId]
│  │  │        ├─ [profileId]
│  │  │        │  ├─ page
│  │  │        │  │  └─ ...
│  │  │        │  ├─ page.js
│  │  │        │  ├─ page.js.map
│  │  │        │  └─ page_client-reference-manifest.js
│  │  │        ├─ page
│  │  │        │  └─ ...
│  │  │        ├─ page.js
│  │  │        ├─ page.js.map
│  │  │        └─ page_client-reference-manifest.js
│  │  ├─ app-paths-manifest.json
│  │  ├─ chunks
│  │  │  ├─ ...
│  │  │  └─ ssr
│  │  │     └─ ...
│  │  ├─ edge
│  │  │  └─ chunks
│  │  │     └─ ...
│  │  ├─ interception-route-rewrite-manifest.js
│  │  ├─ middleware
│  │  │  └─ middleware-manifest.json
│  │  ├─ middleware-build-manifest.js
│  │  ├─ middleware-manifest.json
│  │  ├─ next-font-manifest.js
│  │  ├─ next-font-manifest.json
│  │  ├─ pages
│  │  │  ├─ _app
│  │  │  │  ├─ build-manifest.json
│  │  │  │  ├─ next-font-manifest.json
│  │  │  │  ├─ pages-manifest.json
│  │  │  │  └─ react-loadable-manifest.json
│  │  │  ├─ _app.js
│  │  │  ├─ _app.js.map
│  │  │  ├─ _document
│  │  │  │  ├─ next-font-manifest.json
│  │  │  │  ├─ pages-manifest.json
│  │  │  │  └─ react-loadable-manifest.json
│  │  │  ├─ _document.js
│  │  │  ├─ _document.js.map
│  │  │  ├─ _error
│  │  │  │  ├─ build-manifest.json
│  │  │  │  ├─ next-font-manifest.json
│  │  │  │  ├─ pages-manifest.json
│  │  │  │  └─ react-loadable-manifest.json
│  │  │  ├─ _error.js
│  │  │  └─ _error.js.map
│  │  ├─ pages-manifest.json
│  │  ├─ server-reference-manifest.js
│  │  └─ server-reference-manifest.json
│  ├─ static
│  │  ├─ chunks
│  │  │  └─ ...
│  │  ├─ development
│  │  │  ├─ _buildManifest.js
│  │  │  ├─ _clientMiddlewareManifest.json
│  │  │  └─ _ssgManifest.js
│  │  └─ media
│  │     └─ ...
│  ├─ trace
│  ├─ transform.js
│  └─ transform.js.map
├─ README.md
├─ eslint.config.mjs
├─ jsconfig.json
├─ migrations
│  ├─ init.sql
│  └─ init_db.py
├─ next.config.mjs
├─ package-lock.json
├─ package.json
├─ postcss.config.mjs
├─ public
│  ├─ AkzidGroCFFBol.otf
│  ├─ AkzidGroCFFReg.otf
│  ├─ file.svg
│  ├─ fonts
│  │  └─ ...
│  ├─ globe.svg
│  ├─ logo.svg
│  ├─ next.svg
│  ├─ uploads
│  │  └─ users
│  │     ├─ 1
│  │     │  └─ 1
│  │     ├─ 2
│  │     │  └─ 6
│  │     ├─ 4
│  │     └─ 5
│  ├─ vercel.svg
│  └─ window.svg
├─ src
│  ├─ app
│  │  ├─ AkzidGroCFFBol.otf
│  │  ├─ AkzidGroCFFMd.otf
│  │  ├─ AkzidGroCFFReg.otf
│  │  ├─ api
│  │  │  ├─ album-images
│  │  │  │  ├─ [id]
│  │  │  │  │  └─ route.js
│  │  │  │  └─ route.js
│  │  │  ├─ profiles
│  │  │  │  ├─ [id]
│  │  │  │  │  └─ route.js
│  │  │  │  ├─ route.js
│  │  │  │  ├─ share-email
│  │  │  │  │  └─ route.js
│  │  │  │  └─ shared-profiles
│  │  │  │     └─ route.js
│  │  │  └─ users
│  │  │     ├─ [userId]
│  │  │     │  └─ route.js
│  │  │     ├─ login
│  │  │     │  └─ route.js
│  │  │     ├─ logout
│  │  │     │  └─ route.js
│  │  │     └─ route.js
│  │  ├─ components
│  │  │  ├─ PhotoCard.jsx
│  │  │  ├─ PhotoList.jsx
│  │  │  ├─ ProfileCard.jsx
│  │  │  ├─ ProfileList.jsx
│  │  │  ├─ ShareProfileModal.jsx
│  │  │  └─ SignOutButton.jsx
│  │  ├─ favicon.ico
│  │  ├─ globals.css
│  │  ├─ layout.js
│  │  ├─ lib
│  │  │  ├─ session.js
│  │  │  └─ util.js
│  │  ├─ login
│  │  │  └─ page.js
│  │  ├─ page.js
│  │  └─ user
│  │     └─ [userId]
│  │        ├─ [profileId]
│  │        │  └─ page.js
│  │        └─ page.js
│  ├─ config.js
│  └─ middleware.js
└─ util
   └─ secrets.sh

```