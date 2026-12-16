---
name: quok-calendar
description: Manage shared Quok family calendar events, schedules, and home or event weather forecasts through Quok MCP tools. Use when the user asks to find, list, inspect, create, update, confirm, propose, reschedule, assign, or delete events, or check home or event weather in Quok or in a family, household, or shared calendar.
---

# Quok Calendar

Quok holds the family's shared household calendar. Use Quok's MCP tools for shared family events and the household schedule.

## Connect

1. Confirm that the Quok MCP tools are available.
2. Call `server_info` before the first calendar operation when the connected family, member, or environment is unclear.
3. If the Quok MCP tools are unavailable, tell the user to connect `https://api.getquok.com/mcp` in their connector settings and stop.

## Choose the tool

- Use `list_family_events` for events within a known time window.
- Use `search_family` with the event type filter when the user gives a keyword but no event id.
- Use `get_family_event` to inspect one known event and obtain its current version.
- Use `create_family_event` to add an event.
- Use `update_family_event` to change an event or transition its status.
- Use `delete_family_event` only for permanent deletion.
- Use `get_family_weather` to read the family's home weather forecast summary (omit `eventId`) or the forecast for one scheduled event (pass `eventId`, and `occurrenceStart` for a recurring event).

Treat the tool's live input schema as authoritative. Do not invent fields or rely on a copied schema.

## Read safely

- Translate relative dates using the current date and the user's locale and timezone.
- Send explicit ISO 8601 offsets in event-list windows. Treat `from` as inclusive and `to` as exclusive.
- Search first when a title could match multiple events. Ask the user to choose only when the results remain ambiguous.
- Fetch the event before updating or deleting it unless the current result already contains its id, full details, and version.
- Use `search_family` with the member entity filter to resolve named assignees. Ask when the member remains ambiguous, and never guess member ids.
- Respect the visibility and permissions enforced by Quok. Do not infer or expose inaccessible private events.
- When `get_family_weather` returns a forecast summary, always show the weather data attribution returned by the tool. It returns one summary sentence only (today at home, tomorrow from 7 pm local, or at an upcoming event with coordinates) — do not invent hourly or multi-day figures.

## Write safely

- Preserve every relevant detail the user supplied, including event type, all-day intent, timezone, recurrence, visibility, and assignees.
- Ask a concise question when a missing date, time, timezone, recurrence boundary, or matching event would materially change the result.
- Default normal user-requested events to confirmed. Use proposed only when the user asks to stage something for review.
- For recurring events, use occurrence scopes exposed by the live tool schema. When the schema has no occurrence scope, treat updates and deletions as applying to the entire series even when the request names one occurrence, and clearly report the series-wide effect.
- Pass the latest version as `expectedVersion` for updates and deletes when available.
- Treat an explicit request to delete one identified event as confirmation. Otherwise identify the exact event and obtain confirmation before calling `delete_family_event`.
- Use the entity returned by a successful write. Do not repeat a write or perform a lookup solely to rediscover its id.
- Report the resulting title and time briefly. Surface tool errors rather than claiming success.

## Combine with lists, chores, and Family Wall

When a request also involves tasks, shopping items, a trip list, chores, or a Family Wall announcement, complete the calendar and weather part with this skill and use `quok-lists`, `quok-chores`, or `quok-wall` for the rest. Keep writes independently understandable if any call fails.
