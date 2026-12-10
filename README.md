# Konachan Randomizer for Unbound

Random pictures from [Konachan](https://konachan.com), straight from Discord's `/` picker. A port of
[KonoChan-Randomizer](https://github.com/OTKUSteyler/KonoChan-Randomizer-) (btmc727, Rico040) from Vendetta to
[Unbound](https://unbound.rip).

## Install

In Discord, open Unbound settings, then Plugins, tap Install, and paste:

```
https://raw.githubusercontent.com/Nev3rL0se/konachan-unbound/main/plugins/konachan-randomizer/dist/manifest.json
```

## Commands

| Command | What it does |
|---------|--------------|
| `/konosend nsfw?` | Sends a random picture to the channel as you. Explicit only in NSFW channels, DMs and group DMs. |
| `/konoself nsfw?` | Shows a random picture only to you. |

The **Extra tags** setting adds Konachan tags to every search, such as `scenic sky`.

## Development

```sh
bun install
bun run build                                     # builds plugins/konachan-randomizer/dist
cd plugins/konachan-randomizer && bun test        # 11 tests
bunx @unbound-app/debugger                        # then: bunx ubd debug push konachan-randomizer
```

`dist/` is committed because the install link serves it. Rebuild and commit it after any change.

`package.json` pins `rollup-plugin-swc3` to 0.12.2: 0.12.3 minifies the IIFE as an ES module and strips the plugin's
`start` export, so the plugin would install but do nothing.
