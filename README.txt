PrivatePlug.Shop — Static Store (Dark theme, space background)

What you received:
- index.html (store front)
- admin.html (local admin panel)
- styles.css
- app.js

How it works:
- The site is fully static (no backend). Products are stored in your browser's localStorage.
- Open admin.html to add products: name, price, image URL, description, and checkout link.
- The "Buy" button will open the checkout link you provide (PayPal.Me, Shopify product URL, Stripe checkout link, etc).
- Use Export to save a JSON backup and Import to restore or copy to another device.

Hosting:
- You can host this on GitHub Pages, Netlify, Vercel, or any static hosting.
- To host on GitHub Pages: create a repository, upload these files to the root, and enable Pages -> main branch.
- If you want a custom domain, point it to your host (e.g., GitHub Pages or Netlify).

Notes & tips:
- For quick checkout using PayPal.Me, set the Checkout link field to: https://paypal.me/YOURNAME/45.00
- For credit-card payments with Stripe or Shopify, create a product/checkouts on those services and paste the checkout URL into the product "Checkout link" field.
- This admin is local to the browser. If you need multi-user admin, or server-side payments, we can extend this later with a backend.

Enjoy — PrivatePlug.Shop
