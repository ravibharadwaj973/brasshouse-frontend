# Brasshouse storefront

Next.js storefront with a catalog, shopping bag, cash-on-delivery checkout, and About page. The backend service supplies catalog data, accepts orders, and serves uploaded photos.

Shoppers can combine search and category filters with sorting by best sellers, newest, price, or product name. Best sellers rank by delivered units.

Use Node.js 22.18 or later. From this repository, run `npm ci` and `npm run dev`, then open [localhost:3000](http://localhost:3000). The app proxies requests to the backend at `http://127.0.0.1:4000` by default. Set `BACKEND_URL` in `.env.local` if the backend runs elsewhere. See `.env.example` for the social links and site URL.

For production, set `BACKEND_URL` in the build environment, run `npm run build`, then serve the app with Next.js. The browser uses same-origin routes for categories, products, checkout, and uploaded photos. Serve the storefront over HTTPS to allow customers to share their device location at checkout. Customers can still check out with a typed delivery address if they skip location sharing or deny permission. Keep `app/api.ts` aligned with the backend contract when changing those routes.

For Vercel, set `BACKEND_URL` in the project’s Production environment to the backend’s public HTTPS origin, then redeploy. Set `FRONTEND_URL` on the backend to this storefront’s production origin.

The checkout sends a location lookup through `/api/delivery-address`. Set `GEOAPIFY_API_KEY` on the backend to enable address autofill. Customers can edit the suggested fields or continue with a manual address.

Set `NEXT_PUBLIC_META_PIXEL_ID` to the numeric Meta Events Manager ID in the Vercel Production environment. After a visitor allows ad measurement, the storefront sends `PageView` on page navigation, `AddToCart` when an item is added, and `Purchase` when the backend accepts a cash-on-delivery order. Purchase value is the confirmed order total in INR. Ad preferences can be changed in the footer.

Set `NEXT_PUBLIC_SHIPPING_ESTIMATE` and `NEXT_PUBLIC_RETURN_POLICY` to your published customer terms. Until those values are set, the product and checkout pages direct shoppers to WhatsApp for delivery estimates and return eligibility. `NEXT_PUBLIC_WHATSAPP_NUMBER` can override the existing business phone number using an international number with country code. Redeploy the storefront after changing these public build settings.
