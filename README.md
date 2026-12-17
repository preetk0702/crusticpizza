# Crustic Pizza

Website for Crustic Pizza, live at https://thecrusticpizza.com

Plain HTML, CSS and JavaScript in `public/`. There is no build step. Cloudflare deploys every push to `main`.

| Page | File |
| --- | --- |
| Home | `public/index.html` |
| Menu | `public/menu.html` |
| Build a pizza | `public/build.html` |
| Our pizza | `public/our-pizza.html` |
| Find us | `public/find-us.html` |
| FAQ | `public/faq.html` |
| Order | `public/order.html` |

## Replace before promoting the site

- **Menu**: the lists in `menu.html`, and the matching pizza wheel in `index.html`. `data-top` sets the toppings drawn on a pizza (`pepperoni:20` means 20 slices). Then remove the sample notes and `data-nosnippet` attributes in `menu.html`, `build.html` and `index.html`, and the sample line in `llms.txt`.
- **Phone**: `01234567890` in `find-us.html`. Then add `"telephone"` to the Restaurant data (JSON-LD) in each page.
- **Ordering links**: `order.html`, and the ordering answer in `faq.html` and `llms.txt`.
- **Hours or address**: in the footer and JSON-LD of every page, in `find-us.html`, `faq.html` and `llms.txt`, and the opening hours at the top of `app.js`.
