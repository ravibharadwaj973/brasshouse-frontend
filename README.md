# Brasshouse storefront

Next.js storefront with a catalog, shopping bag, cash-on-delivery checkout, and About page. The backend service supplies catalog data, accepts orders, and serves uploaded photos.

Use Node.js 22.18 or later. From this repository, run `npm ci` and `npm run dev`, then open [localhost:3000](http://localhost:3000). The app proxies requests to the backend at `http://127.0.0.1:4000` by default. Set `BACKEND_URL` in `.env.local` if the backend runs elsewhere. See `.env.example` for the social links and site URL.

For production, set `BACKEND_URL` in the build environment, run `npm run build`, then serve the app with Next.js. The browser uses same-origin routes for the catalog, checkout, and uploaded photos. Keep `app/api.ts` aligned with the backend contract when changing those routes.
