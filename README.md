# Crustic Pizza

Website for Crustic Pizza, live at https://thecrusticpizza.com

Plain HTML, CSS and JavaScript in `public/`. There is no build step. Cloudflare deploys every push to `main`.

## Replace before promoting the site

- **Menu**: `public/index.html`, the `pies` and `sides` lists. `data-top` sets the toppings drawn on the pizza (`pepperoni:20` means 20 slices). Then remove the sample menu note and the `data-nosnippet` attribute around it, and the sample line in `public/llms.txt`.
- **Phone**: search for `01234567890` in `public/index.html`, then add `"telephone"` to the JSON-LD block.
- **Ordering links**: the `order` section in `public/index.html`.
- **Hours or address**: these appear in `public/index.html` (page text, FAQ and JSON-LD), `public/llms.txt`, and the opening hours at the top of `public/app.js`.
