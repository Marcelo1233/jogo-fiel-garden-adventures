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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Game
- The game scene is one 16:9 stage sized with container query units (cqw) so the HUD stays aligned with the background art at any screen size.
- Walkable areas and the game clock live in src/components/game/world.ts as plain functions so they stay testable (src/test/world.test.ts).
- Frame selection and cat follow spacing live in game/animation.ts as pure tested functions; AnimatedSprite renders aligned four-column atlases to avoid whole-image bobbing.
- Swing reachability and walking speed belong to world.ts; swing frame timing is pure logic in swing.ts so the yellow hand and interaction share one reach check.
- Mailbox reachability lives in world.ts and is shared by the hand and interaction; Mailbox renders sample in-world letters, not external email.
- House and greenhouse entry, exit and indoor collision bounds live in world.ts; scene switching preserves garden state and prevents outdoor tools from acting indoors.
- Bench reach, seat and exit points live in world.ts; sit-down and resting frame timing is pure logic in bench.ts (src/test/bench.test.ts), drawn from the menina_sentando sheet over the bench in the background art.
- Flower types, planting spots, reach and the ten-game-day growth curve are pure functions in flowers.ts (src/test/flowers.test.ts); the game keeps a running game-minute counter beside the clock and draws planted flowers from the flores_crescimento atlas (one row per flower, one column per stage).
- Outfit pieces, their colour options and the pixel recolouring are pure functions in outfit.ts (src/test/outfit.test.ts); useOutfitSheets repaints the girl sheets and avatar in the browser from the *_pecas mask atlases (red channel = piece number), so new girl art needs a matching mask.
- The title screen is StartScreen, drawn inside the same stage in cqw; RefugioGame wraps the game and remounts it by key for a new world, so "create" resets everything without per-state reset code. The character name rule is pure in player.ts (src/test/player.test.ts).
