---
name: zennotes-tool-log
description: Use when a user asks about the OpenCode tool log, agent activity in ZenNotes, or which tools ran in a session.
---

# OpenCode tool log

The global `zennotes-tool-log` plugin appends to **OpenCode Tool Log** after tool execution. Agents do not need to invoke this skill to enable logging.

Find the exact title with ZenNotes `search_by_title`; use its returned path and link. To review one session, filter the note for the full session ID. Each bullet gives UTC time, session ID, agent, tool, and outcome. `completed` describes the tool invocation, not proof that its user's goal succeeded.

Do not append a second record manually or reconstruct arguments from the log. If entries stop appearing, check `opencode api plugin.list` and the server log for `zennotes-tool-log`. The hook writes to the existing local note in `~/obsidian`; renaming or moving it requires updating the plugin path.
