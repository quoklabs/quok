---
name: quok-chores
description: Manage Quok family chores, daily routines, completion approvals, Star balances, and family rewards through Quok MCP tools. Use when the user asks about household chores, repeating routines, pending Star approvals, Star balances, or redeeming and managing family rewards in Quok.
---

# Quok Chores, Routines, and Rewards

Quok manages the family's one-off chores, repeating routines, Stars earned by family members, approval reviews for kids' completions, and family rewards.

## Connect

1. Confirm that the Quok MCP tools are available.
2. Call `server_info` before the first chore or reward operation when the connected family, member, or role is unclear.
3. If the Quok MCP tools are unavailable, tell the user to connect `https://api.getquok.com/mcp` in their connector settings and stop.

## Choose the tool

### Chores and routines
- Use `get_task_board_items` for the app's Tasks view (open one-off tasks and each routine's next open occurrence).
- Use `get_chores` to list chore definitions, and `get_chores_by_id` to inspect one definition with its version and allowed actions.
- Use `post_chores` to create a one-off chore or a repeating routine, including its Stars value and assignees.
- Use `patch_chores_by_id` to edit a chore from a chosen date forward or archive it.
- Use `get_routine_days` to read scheduled routine work per local date in a window.
- Use `post_chores_by_id_complete_slot` to complete a scheduled routine date (including a missed past slot) and `post_chores_by_id_override_slot` to change one upcoming date without editing the whole routine.

### Occurrences, completions, and approvals
- Use `get_chore_occurrences` to list dated occurrences in a window or find awards waiting for approval.
- Use `get_chore_occurrences_by_id` to inspect one occurrence and its current version, and `get_chore_occurrences_by_id_history` for its audit trail.
- Use `patch_chore_occurrences_by_id` to edit one pending occurrence's title, Stars, or assignees.
- Use `post_chore_occurrences_by_id_complete` to mark an occurrence done. Organizers and adults release Stars immediately; a kid's completion creates a pending award.
- Use `post_chore_occurrences_by_id_review` to approve or decline a pending award (organizers and adults only).
- Use `post_chore_occurrences_by_id_skip` to skip a pending occurrence with no Stars (organizers and adults only).
- Use `post_chore_occurrences_by_id_reverse` to undo a completion and take back its Stars (only possible while the member's balance covers those Stars).

### Rewards and Stars
- Use `get_members_by_id_points` to read a member's current and pending Star balances, and `get_members_by_id_point_entries` for their Star ledger.
- Use `get_rewards` to list family rewards, and `get_rewards_by_id` to check eligibility, Star cost, and allowed actions before redeeming.
- Use `post_rewards` to create a reward, and `patch_rewards_by_id` to edit or archive one.
- Use `post_rewards_by_id_redeem` to redeem a reward for a member (organizers and adults only). Pass `expectedCost` matching the current reward cost.
- Use `get_reward_redemptions` and `get_reward_redemptions_by_id` to inspect redemptions, and `post_reward_redemptions_by_id_reverse` to undo a redemption and refund its Stars.
- Use `get_chore_commands_by_id` to recover the status of a prior command id if a call timed out.

Treat each tool's live input schema as authoritative. Do not invent fields or rely on a copied schema.

## Read safely

- Resolve member names with `search_family` (member filter) before passing `assigneeIds`, `beneficiaryId`, or `memberId`. Never guess member ids.
- Always fetch the current chore, occurrence, reward, or redemption before a versioned mutation unless the current turn already returned its id and version.
- Before redeeming a reward, inspect `get_rewards_by_id` for the target member so you know the exact `expectedCost` and whether their Star balance and eligibility allow it.

## Write safely

- Pass the current version as a quoted numeric string in `headers["If-Match"]` (for example `"1"`) on every versioned mutation. If the server returns a stale-version conflict (412), re-read the resource, confirm nothing unexpected changed, and retry with the latest version.
- Do not fabricate `Idempotency-Key` headers; the server mints them automatically. Pass `requestId` only when retrying the exact same mutation.
- Confirm with the user before running destructive operations that overwrite, archive, skip, redeem Stars, or reverse completions/redemptions (`patch_chores_by_id`, `patch_chore_occurrences_by_id`, `post_chore_occurrences_by_id_skip`, `post_chore_occurrences_by_id_reverse`, `patch_rewards_by_id`, `post_rewards_by_id_redeem`, `post_reward_redemptions_by_id_reverse`) unless the user already gave an explicit request targeting that exact item.
- Remember Star ordering: a completion cannot be reversed while its Stars have already been spent on an unreversed redemption. Reverse the redemption first if the user wants to undo both.
- Report the resulting state and Star balance briefly. Surface permission or validation errors clearly rather than retrying silently.

## Combine with calendar, lists, and Family Wall

When a request also adds calendar events, shopping or packing list items, or Family Wall notes, complete the chore, routine, Star, or reward part with this skill and use `quok-calendar`, `quok-lists`, or `quok-wall` for the rest.
