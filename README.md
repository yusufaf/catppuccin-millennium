<h3 align="center">
	<img src="https://raw.githubusercontent.com/catppuccin/catppuccin/main/assets/logos/exports/1544x1544_circle.png" width="100" alt="Logo"/><br/>
	<img src="https://raw.githubusercontent.com/catppuccin/catppuccin/main/assets/misc/transparent.png" height="30" width="0px"/>
	Catppuccin for <a href="https://steambrew.app/">Millennium</a>
	<img src="https://raw.githubusercontent.com/catppuccin/catppuccin/main/assets/misc/transparent.png" height="30" width="0px"/>
</h3>

<p align="center">
	<a href="https://github.com/yusufaf/catppuccin-millennium/stargazers"><img src="https://img.shields.io/github/stars/yusufaf/catppuccin-millennium?colorA=363a4f&colorB=b7bdf8&style=for-the-badge"></a>
	<a href="https://github.com/yusufaf/catppuccin-millennium/issues"><img src="https://img.shields.io/github/issues/yusufaf/catppuccin-millennium?colorA=363a4f&colorB=f5a97f&style=for-the-badge"></a>
	<a href="https://github.com/yusufaf/catppuccin-millennium/contributors"><img src="https://img.shields.io/github/contributors/yusufaf/catppuccin-millennium?colorA=363a4f&colorB=a6da95&style=for-the-badge"></a>
</p>

<p align="center">
	<img src="assets/preview.webp" alt="Steam library in all four Catppuccin flavors"/>
</p>

Soothing pastel theme for the **Steam desktop client**, built for the
[Millennium](https://steambrew.app/) modding framework. All four flavors and
all fourteen accents, switchable from Millennium's settings.

> [!NOTE]
> **This is a preview of 1.0.** The main window, library, settings, friends,
> chat, and the store and community pages are themed. Some less-used windows are
> still stock Steam, and a few themed parts have not been checked in a running
> client yet. See [Status](#status), and please
> [report](https://github.com/yusufaf/catppuccin-millennium/issues) anything that
> looks wrong.

## Previews

<details>
<summary>🌻 Latte</summary>
<img src="assets/latte.webp" alt="Steam library in Catppuccin Latte"/>
</details>
<details>
<summary>🪴 Frappé</summary>
<img src="assets/frappe.webp" alt="Steam library in Catppuccin Frappé"/>
</details>
<details>
<summary>🌺 Macchiato</summary>
<img src="assets/macchiato.webp" alt="Steam library in Catppuccin Macchiato"/>
</details>
<details>
<summary>🌿 Mocha</summary>
<img src="assets/mocha.webp" alt="Steam library in Catppuccin Mocha"/>
</details>

## Requirements

- [Millennium](https://steambrew.app/) 3.7 or newer. Steam renamed its generated
  class names in late 2026, and 3.7 is the first version that translates the
  names this theme uses. 3.9 or newer is better: see [Known issues](#known-issues).
- Steam on Windows or Linux

## Installation

1. Open [Catppuccin in the Millennium theme store](https://steambrew.app/theme/jz9LksvElCaYVSaDwcYS)
   and choose **Copy Theme ID**.
2. In Steam, open **Steam → Millennium → Themes** and choose **Install a theme**.
3. Paste the ID and choose **Download & Install**.
4. When it finishes, choose **Use Theme**. Steam's interface reloads with the
   theme on.

New versions appear in **Steam → Millennium → Updates**.

If you installed the theme by hand before, Millennium offers to reinstall it,
which deletes that folder. Save any changes you made to it first, and don't do
this if the folder is a link to your own checkout. Your options go back to their
defaults, because Millennium saves them under the folder name and the store uses
a different one.

### Manual installation

With git, clone this repository into Millennium's themes folder.

Windows, in PowerShell:

```powershell
git clone https://github.com/yusufaf/catppuccin-millennium "$(gp 'HKLM:\SOFTWARE\Wow6432Node\Valve\Steam' | % InstallPath)\millennium\themes\Catppuccin"
```

Linux:

```bash
git clone https://github.com/yusufaf/catppuccin-millennium ~/.steam/steam/millennium/themes/Catppuccin
```

Without git:

1. Download the source code of the
   [latest release](https://github.com/yusufaf/catppuccin-millennium/releases/latest)
   and extract it.
2. Rename the extracted folder to `Catppuccin`. Millennium saves your options
   under the folder name.
3. Move it into `millennium/themes` inside your Steam folder. On Windows that is
   usually `C:\Program Files (x86)\Steam\millennium\themes`.

Millennium cannot update a copy you downloaded and extracted yourself. For a newer
version, repeat the steps and replace the old folder.

After a manual installation, open **Steam → Millennium → Themes** and choose **Use** next to Catppuccin.

## Usage

In **Steam → Millennium → Themes**, open the menu next to Catppuccin and choose
**Configure**. The *Appearance* tab has:

- **Flavor** — Latte, Frappé, Macchiato, Mocha (default: Mocha)
- **Accent** — all fourteen accent colors (default: Mauve)
- **Accent Play Button** — use the accent for Play instead of green (default: off)
- **Corners** — Default, or Rounded for softer buttons, fields, game covers and
  store boxes (default: Default)
- **Hide What's New** — remove the shelf from the library home page (default: off)

When you go back, Millennium asks to reload the Steam interface, which applies
the change.

Steam's green stays green where it carries meaning: installed and ready to
play, positive review sentiment, discounts. The accent is used for selection,
links, focus and primary actions.

## Status

| Area | State |
| --- | --- |
| Window shell, titlebar, window controls | themed |
| Library: game list, home, collections, game page, achievements | themed |
| Settings, downloads, storage manager, game properties | themed |
| Main and context menus, notification tray, dialogs, inputs, switches | themed |
| Friends list | themed |
| Chat windows | themed |
| Group chats and voice | themed, untested in Steam |
| Notification toasts | themed, only chat messages tested in Steam |
| Library news viewer | main parts themed |
| Store & Community, older pages | themed |
| Store & Community, newer pages (cart, charts, news, sales, market, workshop) | themed, may break when Steam rebuilds them |
| Points shop and About page | stock, they are mostly artwork |
| Recordings, soundtrack player, overlay, controller layouts, sign-in | not started, planned after 1.0 |
| Big Picture Mode | not started (tokens only) |

The [issue tracker](https://github.com/yusufaf/catppuccin-millennium/issues) has
the details for each area.

## Known issues

- **Before Millennium 3.9, changing the flavor or accent does not update the
  Store and Community pages until Steam is fully restarted.** Older versions
  keep the colors that were active when Steam started for those pages. The rest
  of the client updates when the interface reloads.
- On Latte, labels on accent buttons are below 4.5:1 with every accent except
  Mauve and Red, because the fill keeps the exact palette color. Text in the
  accent color is darkened instead, so it is not affected.
- Rules that target Steam's generated class names will break when Steam
  regenerates them. Each such rule records the color it replaces, so re-mapping
  after a Steam update is mechanical. Selectors were last checked against
  client build 1797911173 (December 2026).

## Development

Palette CSS is generated from the official palette with
[whiskers](https://github.com/catppuccin/whiskers); do not edit
`src/flavors/` or `src/accents/` by hand.

You need these on your `PATH`:

- [just](https://github.com/casey/just) and [ripgrep](https://github.com/BurntSushi/ripgrep).
  `just check` also uses Perl, which Git for Windows and most Linux
  distributions include. On Windows, run `just` from Git Bash.
- whiskers 2.9.0, the version the
  [workflow](.github/workflows/check.yml) uses. Download it from its
  [release page](https://github.com/catppuccin/whiskers/releases/tag/v2.9.0) and
  name the file `whiskers` (`whiskers.exe` on Windows). On Linux and macOS, also
  run `chmod +x whiskers`. Or build it with
  `cargo install catppuccin-whiskers --version 2.9.0 --locked`.

```bash
just build      # regenerate flavor + accent CSS
just check      # no stray palette variables or hardcoded colors
just coverage   # selectors Steam no longer has, and what is left to theme
```

`just coverage` needs Node, Steam and Millennium installed. It compares selectors
with the CSS Steam ships, so it cannot tell you whether something looks right.

GitHub runs `just check` on every pull request, and fails if the generated CSS is
not what `just build` produces. It cannot run `just coverage`, so do that yourself.

Everything else is hand-written vanilla CSS. Layout:

```
libraryroot.custom.css   entrypoint: main window, menus, modals, toasts
friends.custom.css       entrypoint: friends list and chat
webkit.css               entrypoint: store and community web views
bigpicture.custom.css    entrypoint: Big Picture (tokens only for now)
src/core/                tokens, base, window, surfaces, controls, fields, menus, popovers, text, Steam variables
src/client/              shell, library, library-list, library-home, game-page, achievements, news, friends, chat, voice, settings, notifications, downloads, storage, properties, dialogs
src/webkit/              page, store, community, components
src/tweaks/              the optional extras, one file per option
```

Millennium saves each choice under the option's name in `skin.json`. Renaming an
option or one of its values resets it for everyone, so only add new ones.

Two rules keep flavor switching working:

1. Only `src/flavors/` and `src/accents/` may **define** `--ctp-*` palette
   variables. Everything else consumes them as `var(--ctp-x, #fallback)`.
   Millennium injects condition CSS *before* patch CSS, so a redefinition
   elsewhere would silently override the flavor dropdown.
2. Steam pairs a generated class with each readable one, so plain selectors
   lose on specificity. Repeat the class name instead of reaching for
   `!important`.

To iterate: reopen the window after each CSS edit, or restart Steam if it is the
main window. A plain `location.reload()` brings the window back **unthemed**,
because Millennium only injects on window creation.
Current clients no longer serve DevTools on a local port;
[`docs/HANDOFF.md`](docs/HANDOFF.md) covers how to work without it.

## 💝 Thanks to

- [yusufaf](https://github.com/yusufaf)
- [tkashkin](https://github.com/tkashkin) for
  [Adwaita-for-Steam](https://github.com/tkashkin/Adwaita-for-Steam), the
  clearest reference for how a Millennium theme is structured
- The [Millennium](https://github.com/SteamClientHomebrew/Millennium) team

&nbsp;

<p align="center">
	<img src="https://raw.githubusercontent.com/catppuccin/catppuccin/main/assets/footers/gray0_ctp_on_line.svg?sanitize=true" />
</p>

<p align="center">
	Copyright &copy; 2021-present <a href="https://github.com/catppuccin" target="_blank">Catppuccin Org</a>
</p>

<p align="center">
	<a href="https://github.com/catppuccin/catppuccin/blob/main/LICENSE"><img src="https://img.shields.io/static/v1.svg?style=for-the-badge&label=License&message=MIT&logoColor=d9e0ee&colorA=363a4f&colorB=b7bdf8"/></a>
</p>
