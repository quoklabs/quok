# Quok

Quok is a household organiser: one shared calendar, the task and shopping lists a family keeps together, and the chores, routines, Stars, and rewards that keep the house running.

This plugin pairs the remote Quok MCP server (`https://api.getquok.com/mcp`) with dedicated skills so Claude can read and update your household schedule, lists, and chore routines accurately across chat, Cowork, and Claude Code.

## What is included

- **Quok MCP connector** (`https://api.getquok.com/mcp`): Streamable HTTP server authenticated with OAuth 2.0.
- **`quok-calendar`**: Find, inspect, create, reschedule, and cancel shared family calendar events.
- **`quok-lists`**: Manage family to-do, shopping, grocery, and packing lists and their items.
- **`quok-chores`**: Manage one-off chores, daily routines, completion approvals, Star balances, and family rewards.

## How to use it

1. Install the Quok plugin in Claude and connect the bundled **Quok** connector using your free Quok account (no paid Quok Plus subscription is required to connect).
2. Ask Claude about your household week or tell it what to update:
   - "What is on our family calendar this weekend?"
   - "Add oat milk and bread to the shopping list."
   - "Which chores are waiting for my approval, and how many Stars do the kids have?"
   - "Create a weekday routine to feed the dog worth 2 Stars."

### Standalone skill install

You can also install the skills directly into Claude Code or Codex:

```bash
npx skills add quoklabs/quok --skill '*' --agent claude-code
npx skills add quoklabs/quok --skill '*' --agent codex
```

Replace `'*'` with `quok-calendar`, `quok-lists`, or `quok-chores` to install a single skill.

## Data handling and permissions

- **First-party server only:** All calendar, list, chore, Star, reward, and invitation tool calls go directly to Quok's own server at `https://api.getquok.com/mcp`. The plugin stores no data locally and sends nothing to third-party services.
- **Account-scoped access:** You sign in with OAuth 2.0 using your own Quok account. The server resolves your family from your authenticated membership and enforces row-level security in the database, so the assistant sees only what your role can already see in the Quok app.
- **Tool issue reports (`report_feedback`):** When a Quok tool fails or behaves unexpectedly, the assistant can send a short diagnostic report to Quok's engineering tracker. The server attaches the server version and internal family and member IDs (never a name or email) and instructs the assistant to omit personal family details. Reports are retained for up to 24 months after resolution and can be deleted on request.

## Support and policies

- Setup guide: https://help.getquok.com/assistant/connect-claude-or-chatgpt/
- Help and support: https://help.getquok.com/
- Privacy policy: https://getquok.com/privacy
- Terms of service: https://getquok.com/terms
