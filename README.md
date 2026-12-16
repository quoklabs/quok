# Quok

Quok is a household organiser: one shared calendar, the task and shopping lists a family keeps together, the chores, routines, Stars, and rewards that keep the house running, a shared Family Wall for household messages, and local weather summaries.

This plugin pairs the remote Quok MCP server (`https://api.getquok.com/mcp`) with dedicated skills so Claude can read and manage your household accurately across chat, Cowork, and Claude Code.

## What is included

- **Quok MCP connector** (`https://api.getquok.com/mcp`): Streamable HTTP server authenticated with OAuth 2.0 (56 tools).
- **`quok-calendar`**: Find, inspect, create, reschedule, and delete shared family calendar events.
- **`quok-lists`**: Manage family to-do, shopping, grocery, and packing lists and their items.
- **`quok-chores`**: Manage one-off chores, daily routines, completion approvals, Star balances, and family rewards.

## What Quok's server tools can do (reads, sends, deletes, and access)

Every tool runs on Quok's own server (`https://api.getquok.com/mcp`) scoped to your authenticated family membership. In plain terms, the server includes tools that read, create, update, send/publish, permanently delete, and change access as follows:

- **Calendar and weather:** Read, search, create, update, and **permanently delete** shared family calendar events (`delete_family_event`), and read the family's home or event weather forecast summary (`get_family_weather`).
- **Lists and tasks:** Read, search, create, rename, and **permanently delete** family lists (`delete_family_list`); add, edit, move, tick/untick, and **permanently delete** list items (`delete_family_list_item`).
- **Chores, routines, Stars, and rewards:** Create, edit, and **archive** chores and repeating routines; complete, **skip**, or **reverse** (undo) chore occurrences; approve or decline kids' Star awards; create, edit, and **archive** family rewards; **redeem** rewards using internal family Stars and **reverse** (undo) redemptions. Stars are internal family points with no monetary value — Quok processes no payments or financial transfers.
- **Family Wall messages (sends/publishes and deletes):** Read the shared Family Wall; **post and publish** text messages to the Family Wall (`post_family_wall_message`), which **sends notifications** to other family members who have notifications enabled; edit your own messages (`edit_family_wall_message`); pin and unpin messages; and **remove/delete** messages and their attached photos (`remove_family_wall_message`).
- **Family access (invitations):** Organizers and adults can **create single-use family invite links** (`create_family_invite_link`) that **grant family access** when accepted by someone you send the link to. Quok sends no emails itself — it returns a link for you to share.
- **Tool issue reports (sends diagnostics):** When a Quok tool fails or behaves unexpectedly, the assistant can **send** a short diagnostic report (`report_feedback`) to Quok's engineering tracker containing the server version, internal family and member IDs (never a name or email), and the assistant's description of the tool issue.

Tools that delete, remove, archive, overwrite, skip, redeem, or reverse data are annotated as destructive so Claude asks before running them.

## How to use it

1. Install the Quok plugin in Claude and connect the bundled **Quok** connector using your free Quok account (no paid Quok Plus subscription is required to connect).
2. Ask Claude about your household week or tell it what to update:
   - "What is on our family calendar this weekend?"
   - "Add oat milk and bread to the shopping list."
   - "Which chores are waiting for my approval, and how many Stars do the kids have?"
   - "Post on the Family Wall that dinner is at 6:30 tonight."

### Standalone skill install

You can also install the skills directly into Claude Code or Codex:

```bash
npx skills add quoklabs/quok --skill '*' --agent claude-code
npx skills add quoklabs/quok --skill '*' --agent codex
```

Replace `'*'` with `quok-calendar`, `quok-lists`, or `quok-chores` to install a single skill.

## Data handling and privacy

- **First-party server only:** All tool calls go directly to Quok's own server at `https://api.getquok.com/mcp`. The plugin stores no data locally and sends nothing to third-party services.
- **Account-scoped access:** You sign in with OAuth 2.0 using your own Quok account. The server derives your family from your authenticated membership and enforces row-level security in the database, so the assistant sees only what your role can already see in the Quok app.
- **Diagnostic report retention:** Reports sent through `report_feedback` are retained for up to 24 months after resolution and can be deleted on request (privacy policy §2.9).

## Support and policies

- Setup guide: https://help.getquok.com/assistant/connect-claude-or-chatgpt/
- Help and support: https://help.getquok.com/
- Privacy policy: https://getquok.com/privacy
- Terms of service: https://getquok.com/terms
