import { Plugin } from "@opencode/plugin"
import ZellijNamer from "opencode-zellij-namer"

export default Plugin.define({
  id: "zellij-namer",
  async setup(ctx) {
    // Instantiate the V1 plugin factory with what it needs
    const v1 = await ZellijNamer({ directory: ctx.location.directory })

    const controller = new AbortController()

    void (async () => {
      for await (const event of ctx.event.subscribe({ signal: controller.signal })) {
        const properties = event.properties ?? {}
        try {
          await v1.event({ event: { type: event.type, ...properties } })
        } catch (e) {
          console.error("[zellij-namer-wrapper]", e?.message ?? e)
        }
      }
    })()

    return () => controller.abort()
  },
})
