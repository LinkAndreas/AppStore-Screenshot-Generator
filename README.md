<p align="center">
  <a href="https://storyframe.linkandreas.de/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/readme/hero-dark.png">
      <img src="docs/readme/hero-light.png" alt="Storyframe: your app's story, frame by frame. App Store screenshots for iPhone, iPad, Mac and Apple Watch." width="100%">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://storyframe.linkandreas.de/"><img src="https://img.shields.io/badge/Open_Storyframe-16191B?style=for-the-badge" alt="Open Storyframe"></a>
  <a href="CHANGELOG.md"><img src="https://img.shields.io/github/package-json/v/LinkAndreas/Storyframe?style=for-the-badge&label=version&labelColor=5F676C&color=5F676C" alt="Version"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-5F676C?style=for-the-badge" alt="MIT license"></a>
</p>

**Storyframe** turns your raw app screenshots into App Store screenshots: pick a layout, a
background and an official Apple device frame, write your headlines, and export every device and
language at the size App Store Connect expects. It is free, runs in your browser and needs no
sign-up. The editor never uploads your screenshots.

[Open the app](https://storyframe.linkandreas.de/) or read on:
[How it works](#how-it-works), [Features](#features), [Devices](#devices-and-sizes),
[AI agents](#for-ai-agents-mcp), [Run it yourself](#run-it-yourself), [What's new](CHANGELOG.md)

## How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/editor-dark.png">
  <img src="docs/readme/editor-light.png" alt="The editor with three iPhone screens on the canvas, devices and languages on the left and the text settings on the right" width="100%">
</picture>

1. **Add screenshots** of your app for iPhone, iPhone Duo, iPad, Mac or Apple Watch.
2. **Style each screen:** choose a layout, a background and a frame, and write a headline. Add
   languages to localize.
3. **Export** every device and language as one ZIP, sorted into folders.

### On your phone

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/phone-dark.png">
  <img src="docs/readme/phone-light.png" alt="Storyframe on a phone: one whole screen on the canvas, and the same project with the device settings open below it" width="560">
</picture>

Swipe from screen to screen, and change text, background and device in a sheet while the whole
screenshot stays in view. Export is always in the top bar.

## Features

- **Layouts:** Classic, Big & Bold, Floating, Text Below and Tilted, shown as live previews of your
  own screen. The device keeps clear of your text.
- **Apple device frames:** iPhone 18 and 17 Pro Max, iPhone Duo, iPad Pro M5 and M4, MacBook Pro and
  Air, Apple Watch Ultra 3 and Series 11, each measured to fit to the pixel.
- **Backgrounds:** 52 gradients, 28 solid colors, or your own. The text switches between black and
  white to stay readable.
- **Typography:** eight typefaces, sizes S to XL, alignment and colors for headline and subtitle.
- **Placement:** drag the device on the canvas, nudge it with the arrow keys, snap it to the center,
  tilt and scale it.
- **Languages:** a set of screens per language, including Japanese, Chinese, Korean and Russian. The
  editor itself speaks English, German, French, Spanish, Italian, Portuguese (Brazil), Dutch,
  Japanese, Korean, Chinese (Simplified) and Russian.
- **AI agents:** an MCP server lets Claude, Cursor and other agents create complete sets for you.
- **Light and dark mode.**

## Devices and sizes

<p align="center">
  <img src="docs/readme/devices.png" alt="An example garden app framed for iPhone, iPad, Mac and Apple Watch" width="100%">
</p>

| Slot | Export size | Frames | Folder in the ZIP |
| --- | --- | --- | --- |
| iPhone 6.9" | 1320 × 2868 | iPhone 18 Pro Max, iPhone 17 Pro Max | `iPhone_6.9` |
| iPhone Duo, open | 2007 × 2853 | iPhone Duo | `iPhone_Duo_Inner` |
| iPhone Duo, closed | 1398 × 2034 | iPhone Duo | `iPhone_Duo_Outer` |
| iPad 13" | 2064 × 2752 | iPad Pro 13" (M5, M4) | `iPad_13` |
| Mac | 2880 × 1800 | MacBook Pro 16", MacBook Air 15" | `Mac` |
| Apple Watch Ultra | 422 × 514 | Apple Watch Ultra 3 | `Watch_Ultra` |
| Apple Watch | 416 × 496 | Apple Watch Series 11 (46 mm) | `Watch_Series` |

Upload screenshots at the App Store size. Other accepted sizes (for example Mac 1440 × 900) and the
same aspect ratio are scaled automatically. Exports are organized as `<folder>/<language>/screen_<n>.png`.

## For AI agents (MCP)

Storyframe includes a [Model Context Protocol](https://modelcontextprotocol.io) server that renders
the same screenshots as the editor (same frames, layouts and typefaces) without a browser, so an
agent can turn your app's raw screenshots into a complete, branded set.

> *"Use Storyframe to make App Store screenshots for my habit tracker from `./shots/*.png`, in
> English and German. Coral gradient, white Manrope headlines, Big & Bold layout."*

### Hosted: nothing to install

```bash
# Claude Code
claude mcp add --transport http storyframe https://storyframe.linkandreas.de/mcp
```

- **Claude (web and desktop):** *Settings → Connectors → Add custom connector* with
  `https://storyframe.linkandreas.de/mcp`.
- **Cursor:** add `{"mcpServers": {"storyframe": {"url": "https://storyframe.linkandreas.de/mcp"}}}`
  to `.cursor/mcp.json`.

The hosted server can't read files on your machine: pass screenshots as https URLs, or upload them
first and use the returned reference. Results come back as download links (each PNG plus a ZIP)
that expire after an hour.

```bash
curl -s --data-binary @screen.png https://storyframe.linkandreas.de/mcp/uploads
# → {"image":"upload:…","width":1320,"height":2868,"expiresAt":"…"}
```

### Local: reads and writes your files

```bash
npm run mcp:install && npm run mcp:build
claude mcp add storyframe -- node "$PWD/mcp/dist/server.js"
```

Locally, screenshots can be file paths, and the PNGs are written to `outputDir` (default
`./appstore-screenshots` in the directory the agent starts the server from).

### Tools

| Tool | What it does |
| --- | --- |
| `get_design_options` | Devices and screenshot sizes, frames, typefaces, backgrounds, layouts, defaults and copywriting tips. |
| `render_screenshots` | Renders a set from a shared `brand` (background, text colors, typefaces, frame, layout) plus one `screens` entry per screenshot with `title`, `subtitle`, `locale`, `device` and optional overrides. Returns the files, warnings and small previews the agent can check. |

The `app_store_screenshot_set` prompt guides an agent through writing the copy, choosing a brand,
rendering and reviewing. Japanese, Chinese, Korean and other non-Latin text uses Noto fonts fetched
on demand.

## Run it yourself

Requires [Node.js](https://nodejs.org/) 22 or later.

```bash
git clone https://github.com/LinkAndreas/Storyframe.git
cd Storyframe
npm install
npm run dev
```

To try it on a phone in the same network, run `npm run dev -- --host` and open the address it
prints. Adding screens needs HTTPS there (Safari allows `crypto.randomUUID` only on secure pages).

| Command | What it does |
| --- | --- |
| `npm run dev` | Editor with hot reload |
| `npm run build` | Type-check and build the editor into `dist/` |
| `npm run lint` | Lint the project |
| `npm run mcp:install`, `mcp:build`, `mcp:test` | Install, build and test the MCP server |
| `npm run mcp:start`, `mcp:start:http` | Run the MCP server over stdio or HTTP |

**Built with** React 19, TypeScript and Vite. The editor exports with `html-to-image` and `JSZip`;
the MCP server renders with `satori` and `resvg`. Both share the device catalog, layouts, fonts and
presets in `src/shared`, so they produce the same images.

<details>
<summary><b>Adding a device frame</b></summary>

1. Copy the portrait PNG from Apple's bezel download into `src/assets/Bezels/<pack>/PNG/`.
2. Measure it: `node scripts/measure-bezels.mjs "src/assets/Bezels/<pack>/PNG/<file>.png"` prints
   the bezel size, the screen opening (it should equal the App Store screenshot size) and the corner
   radii that make the screenshot fit.
3. Add it to `BEZELS` in `src/shared/layout.ts` with those numbers.
4. `npm run mcp:test` renders every frame and fails if the background shows through anywhere around
   the screen or the screenshot shows outside the device.

</details>

<details>
<summary><b>Releases and deployment</b></summary>

Release notes live in [CHANGELOG.md](CHANGELOG.md), which also feeds the app's "What's New" sheet and
the version history page (translations in `legal/releases.ts`). The version above comes from
`package.json`.

The Docker images, containers and the folder on the VPS keep the project's first name,
`appstore-screenshot-generator`.

Every push to `main` runs `.github/workflows/deploy.yml`: GitHub tests the MCP server, builds the
Docker images and pushes them, tagged with the commit SHA:

- `ghcr.io/linkandreas/appstore-screenshot-generator`: the editor served by
  [Caddy](https://caddyserver.com) (`docker/Caddyfile`), which also proxies `/mcp` to the MCP container.
- `ghcr.io/linkandreas/appstore-screenshot-mcp`: the MCP server (`Dockerfile` target `mcp`).

The Hostinger VPS only receives `compose.yaml` in `~/appstore-screenshot-generator`, pulls those
images and restarts the containers. They publish no ports: they join the shared Docker network
`web`, where the `cloudflared` container reaches the editor at
`http://appstore-screenshot-generator:32775` and serves it with HTTPS at
<https://storyframe.linkandreas.de>.

Repository secrets: `HOSTINGER_HOST`, `HOSTINGER_USERNAME`, `HOSTINGER_SSH_KEY`.

To roll back, run on the VPS:
`cd ~/appstore-screenshot-generator && TAG=<older commit sha> docker compose up -d`.

To run the production image locally:
`docker build -t appstore-screenshot-generator . && docker run --rm -p 32775:32775 appstore-screenshot-generator`
→ <http://localhost:32775>.

</details>

## Credits

Device frames come from Apple's official
[product bezels](https://developer.apple.com/design/resources/#product-bezels). All rights to
these assets belong to Apple; they are used in accordance with Apple's design guidelines.

<details>
<summary>Bezel downloads used</summary>

- [iPhone 18](https://devimages-cdn.apple.com/design/resources/download/Bezel-iPhone-18.dmg) · [iPhone 17](https://devimages-cdn.apple.com/design/resources/download/Bezel-iPhone-17.dmg) · [iPhone Duo](https://devimages-cdn.apple.com/design/resources/download/Bezel-iPhone-Duo.dmg)
- [iPad Pro (M5)](https://devimages-cdn.apple.com/design/resources/download/Bezel-iPad-Pro-(M5).dmg) · [iPad Pro M4](https://devimages-cdn.apple.com/design/resources/download/Bezel-iPad-Pro-M4.dmg)
- [MacBook Pro M5](https://devimages-cdn.apple.com/design/resources/download/Bezel-MacBook-Pro-M5.dmg) · [MacBook Air M5](https://devimages-cdn.apple.com/design/resources/download/Bezel-MacBook-Air-M5.dmg)
- [Apple Watch Ultra 3](https://devimages-cdn.apple.com/design/resources/download/Bezel-Apple-Watch-Ultra-3-2025.dmg) · [Apple Watch Series 11](https://devimages-cdn.apple.com/design/resources/download/Bezel-Apple-Watch-Series-11-2025.dmg)

</details>

App Store, iPhone, iPad, Mac and Apple Watch are trademarks of Apple Inc. Storyframe is not
affiliated with Apple.

## License

[MIT](LICENSE) © 2026 Andreas Link. Contributions are welcome: open an issue or a pull request.

<sub>Originally coded using Google Antigravity. Made with ❤️ for the Apple developer community.</sub>
