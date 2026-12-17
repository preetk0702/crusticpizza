# Crustic Pizza

Website for Crustic Pizza, live at https://thecrusticpizza.com. Cloudflare deploys every push to `main`.

## Everyday changes

Sign in at https://thecrusticpizza.com/admin to change hours, holiday hours, phone, ordering links, menu, toppings and allergens. Changes show on the site right away, and in the data Google and AI assistants read. "Undo last save" goes back up to ten saves.

## Password

The first password is the `ADMIN_PASSWORD` secret in Cloudflare (Workers & Pages, crusticpizza, Settings, Variables and Secrets), at least 10 characters. It can then be changed on the admin page, where it is stored only as a salted hash. Forgot it? Put a new value in `ADMIN_PASSWORD` and use that. Never put a password in this repo, because the repo is public.

## Files

- `src/pages.js`: page wording. `{{hours}}` and similar words are filled in from the shop settings.
- `src/render.js`: page layout, search data, sitemap and `llms.txt`.
- `src/defaults.js`: starting content, used until the first save.
- `src/content.js`: checks what the admin page saves.
- `src/index.js`: routes, sign-in and storage. `src/admin.js`: admin page.
- `assets/`: styles, scripts, fonts and images.

Update the privacy page in `src/pages.js` before adding a form, ads, email signup or other analytics. Have a Georgia attorney review the terms and privacy pages.
