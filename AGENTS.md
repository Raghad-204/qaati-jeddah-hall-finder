<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Halls live in the Lovable Cloud `halls` table; public pages read approved halls through src/lib/halls.functions.ts (publishable-key server client) and src/lib/halls-query.ts. HALLS in src/lib/halls.ts stays only as decor photos and test fixtures. Why: one source of truth with admin approval.
- New halls are inserted from the browser as status=pending (src/lib/submit-hall.ts); RLS only allows pending inserts, and only the admin role (user_roles, granted by trigger to the verified admin email) reads non-approved rows or changes status. Why: no server code needed for submissions, security stays in the database.
- hall-images is a private bucket (workspace blocks public buckets) with an anon read policy; stored image URLs are 10-year signed URLs. Why: keep plain image URLs in halls.images.
- /admin is ssr:false and renders its own sign-in form instead of redirecting. Why: single admin page, session lives in the browser.
- Filters live in URL search params parsed by src/lib/search.ts. Why: shareable results and back-button support.
- Each page renders a phone layout (below md) and a computer layout (md+) matching the 01–07 and W01–W04 designs. Why: the two designs differ structurally, not just in sizing.
- Favorites are stored in the browser (localStorage) and shown at /halls?fav=1. Why: no accounts and no extra page beyond the PRD.
- Hall categories (الأقسام) live in src/lib/categories.ts and filter /halls via the `type` search param. Why: reuse the results page and empty state.
- hall-images: anon insert-only (jpg/png/webp ≤5MB via bucket limits + extension check); update/delete admin-only. Why: owners submit without accounts but cannot overwrite files.
- The hall chat assistant (src/lib/assistant.*) sends only approved halls to the AI Gateway and returns hall IDs via JSON schema; the server maps IDs back to real halls, so cards can never show invented halls. Chat is not persisted. Why: no invented data, no personal data stored.
- Assistant tools (favorites, WhatsApp draft) are returned as a structured `tool` field, validated server-side in runTool against approved halls, and executed in the browser (favorites stay in localStorage, synced via a window event). Why: favorites live in the browser and the model can never act on invented halls.
