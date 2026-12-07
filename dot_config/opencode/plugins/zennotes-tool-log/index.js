import { open } from "node:fs/promises"
import { constants } from "node:fs"
import { homedir } from "node:os"
import { join } from "node:path"

const note = join(homedir(), "obsidian", "OpenCode Tool Log.md")
const field = value => String(value ?? "unknown").replace(/[\r\n`]/g, "_")

export default {
  id: "zennotes-tool-log",
  async setup(ctx) {
    await ctx.tool.hook("execute.after", async event => {
      const time = new Date().toISOString()
      try {
        const agent = event.agent ?? (await ctx.session.get({ sessionID: event.sessionID })).agent
        const exit = event.result?.metadata?.exit
        const outcome = typeof exit === "number" ? `exit ${exit}` : event.status
        const line = [time, event.sessionID, agent, event.tool, outcome].map(field).join("` · `")
        // Append without creating a replacement if the user moves or deletes the note.
        const file = await open(note, constants.O_WRONLY | constants.O_APPEND | constants.O_NOFOLLOW)
        try {
          await file.write(`- \`${line}\`\n`)
        } finally {
          await file.close()
        }
      } catch (error) {
        console.error("[zennotes-tool-log] Could not append tool record:", error.message)
      }
    })
  },
}
