import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

// Temporary workaround: Pi 1.8.0 always enables mouse reporting in fullscreen mode,
// which prevents native terminal text selection without a modifier key.
// Remove once https://github.com/earendil-works/pi/issues/8913 ships a supported
// opt-out, such as PI_DISABLE_MOUSE. The closed, unmerged implementation was
// https://github.com/earendil-works/pi/pull/9039. Pi-tui already supports
// TuiAltScreen({ mouse: false }), but coding-agent does not expose it.
const ENABLE_MOUSE = /\x1b\[\?(?:1000|1002|1003|1006)h/g;
const DISABLE_MOUSE = "\x1b[?1006l\x1b[?1003l\x1b[?1002l\x1b[?1000l";
const INSTALLED = Symbol.for("pi-config.disable-fullscreen-mouse");

type Write = typeof process.stdout.write;
type GlobalState = typeof globalThis & { [INSTALLED]?: true };

function installMouseFilter(): void {
  const state = globalThis as GlobalState;
  if (state[INSTALLED]) return;
  state[INSTALLED] = true;

  const write = process.stdout.write.bind(process.stdout) as Write;
  // Pi re-enables mouse reporting after suspend, external editors, and renderer switches.
  process.stdout.write = ((chunk: unknown, ...args: unknown[]) =>
    write(
      typeof chunk === "string" ? chunk.replace(ENABLE_MOUSE, "") : (chunk as Uint8Array),
      ...(args as [never]),
    )) as Write;
}

export default function (pi: ExtensionAPI) {
  installMouseFilter();

  pi.on("session_start", (_event, ctx) => {
    if (ctx.mode !== "tui") return;
    // Fullscreen may start before extensions, so clear the initial enable sequence too.
    setTimeout(() => process.stdout.write(DISABLE_MOUSE), 100);
  });
}
