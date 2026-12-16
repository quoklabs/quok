---
name: quok-wall
description: Read, post, edit, pin, unpin, and remove shared Quok Family Wall messages through Quok MCP tools. Use when the user asks to check recent family announcements or messages, post a note to the Family Wall, edit or delete a wall message, or pin and unpin household notes in Quok.
---

# Quok Family Wall

Quok's Family Wall is the household's shared message board for notes, announcements, and pinned reminders. Use Quok's MCP tools for shared Family Wall messages.

## Connect

1. Confirm that the Quok Family Wall MCP tools are available.
2. Call `server_info` before the first wall operation when the connected family, member, or role is unclear.
3. If the Quok MCP tools are unavailable, tell the user to connect `https://api.getquok.com/mcp` in their connector settings and stop. If other Quok tools are available but Family Wall tools are absent, explain that Family Wall is not enabled for this family and stop.

## Choose the tool

- Use `read_family_wall` to read the Family Wall newest first, along with pinned messages (`pinned`), whether the connected member can pin (`canPin`), and `nextCursor` for older pages.
- Use `post_family_wall_message` to publish a new text message to the Family Wall as the connected member.
- Use `edit_family_wall_message` to replace the text of a message written by the connected member.
- Use `remove_family_wall_message` to remove a message (and any attached photos) from the Family Wall.
- Use `pin_family_wall_message` to pin a message to the top of the Family Wall.
- Use `unpin_family_wall_message` to unpin a message from the top of the Family Wall.

Treat each tool's live input schema as authoritative. Do not invent fields or rely on a copied schema.

## Read safely

- Start with `read_family_wall` before editing, removing, pinning, or unpinning a message unless the current turn already returned its `id`, author, and `version`.
- Use `nextCursor` to fetch older pages only when the requested message is not on the current page.
- Note that photo view URLs returned by `read_family_wall` expire, and removed messages remain as placeholder records with their author but no text or photos.
- Check `canPin` and `pinned` from `read_family_wall` before attempting to pin or unpin.

## Write safely

- Remember that `post_family_wall_message` publishes to the whole family and sends notifications to members who have notifications enabled. Confirm the wording first if you are drafting a message the user did not supply verbatim.
- Only the original author can edit a message with `edit_family_wall_message` (even organizers cannot edit another member's post). Always pass the integer `version` from the latest read; if a version conflict occurs, re-read the wall and confirm nothing unexpected changed before retrying.
- Confirm with the user before running destructive operations (`edit_family_wall_message` and `remove_family_wall_message`) unless the user already gave an explicit request targeting that exact message. Warn when removing a message with attached photos that those photos are permanently deleted.
- Remember role rules: organizers and adults can remove any family member's message and pin or unpin messages; other members can only remove their own messages and cannot pin or unpin.
- A family can pin up to 10 messages. If `pin_family_wall_message` is refused with `pin_limit`, list the currently pinned messages and ask which one to unpin first.
- Do not fabricate `Idempotency-Key` headers; the server mints them automatically. Pass `requestId` only when retrying the exact same wall write.
- Report the posted, edited, pinned, unpinned, or removed message briefly. Surface permission or validation errors clearly rather than retrying silently.

## Combine with calendar, lists, and chores

When a request also involves calendar events, lists, or chores (for example, adding an event and posting a reminder on the Family Wall), complete the Family Wall part with this skill and use `quok-calendar`, `quok-lists`, or `quok-chores` for the rest. Keep each write independently understandable if any call fails.
