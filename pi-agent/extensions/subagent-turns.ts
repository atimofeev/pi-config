import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

// Turn budgets come from subagents.json defaultMaxTurns and agent frontmatter.
// pi-subagents lets a caller's max_turns override the project default
// (tintinweb/pi-subagents#285), so drop it before the Agent tool runs.
export default function (pi: ExtensionAPI) {
  pi.on("tool_call", (event) => {
    if (event.toolName !== "Agent") return;
    const input = event.input as { max_turns?: unknown };
    if ("max_turns" in input) delete input.max_turns;
  });
}
