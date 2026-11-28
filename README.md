# Brasshouse storefront

Next.js storefront with a catalog, shopping bag, cash-on-delivery checkout, and About page. The backend service supplies catalog data, accepts orders, and serves uploaded photos.

Shoppers can combine search and category filters with sorting by best sellers, newest, price, or product name. Best sellers rank by delivered units.

Use Node.js 22.18 or later. From this repository, run `npm ci` and `npm run dev`, then open [localhost:3000](http://localhost:3000). The app proxies requests to the backend at `http://127.0.0.1:4000` by default. Set `BACKEND_URL` in `.env.local` if the backend runs elsewhere. See `.env.example` for the social links and site URL.

For production, set `BACKEND_URL` in the build environment, run `npm run build`, then serve the app with Next.js. The browser uses same-origin routes for categories, products, checkout, and uploaded photos. Serve the storefront over HTTPS to allow customers to share their device location at checkout. Customers can still check out with a typed delivery address if they skip location sharing or deny permission. Keep `app/api.ts` aligned with the backend contract when changing those routes.

For Vercel, set `BACKEND_URL` in the project’s Production environment to the backend’s public HTTPS origin, then redeploy. Set `FRONTEND_URL` on the backend to this storefront’s production origin.

The checkout sends a location lookup through `/api/delivery-address`. Set `GEOAPIFY_API_KEY` on the backend to enable address autofill. Customers can edit the suggested fields or continue with a manual address.
