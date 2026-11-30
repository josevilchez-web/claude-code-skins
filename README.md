# claude-code-skins

Skins for the [Claude Code](https://claude.com/claude-code) terminal. Each skin replaces the welcome header with braille pixel art and ships a matching color theme.

| Skin | Header | Theme |
| --- | --- | --- |
| `legend-blade` | A blade resting in a mossy stone, with a gold emblem and wings on the guard | Forest-night ink, polished steel, gold and moss |
| `rose-neon` | A neon rose | Wine-plum ink with a pink, magenta and violet glow |

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install legend-blade --marketplace josevilchez-web/claude-code-skins
/plugin install rose-neon --marketplace josevilchez-web/claude-code-skins
```

Answer `y` to add the marketplace, then pick a scope (user scope loads it in every session).

From a shell:

```
claude plugin install legend-blade --marketplace josevilchez-web/claude-code-skins
```

## Use

Pick a skin with `/theme`. The header follows the active theme, so you can install several skins and switch between them:

- `legend-blade:legend-blade` shows the blade
- `rose-neon:rose-neon` shows the rose

Any other theme leaves Claude Code's own header in place.

`legend-blade` has three drawing styles. Change them in `/config` under **Blade style**:

- `outline`
- `outline-gold-emblem` (default)
- `filled`

## Tips

**Skip the logo flash.** Themes that ship inside a plugin load a moment after Claude Code starts, so its own logo can flash first. To avoid this, copy the theme into your user themes folder and select it from there:

```
mkdir -p ~/.claude/themes
cp ~/.claude/plugins/marketplaces/claude-code-skins/plugins/legend-blade/themes/legend-blade.json ~/.claude/themes/
```

Then choose `legend-blade` in `/theme`.

**Match the background.** Claude Code cannot paint the terminal's own background. Set it in your terminal app:

| Skin | Background |
| --- | --- |
| `legend-blade` | `#0E120D` |
| `rose-neon` | `#1D1420` |

**Width.** The header is about 125 columns wide and is clipped in narrower windows.

## License

MIT. Fan art inspired by classic fantasy blades. Not affiliated with or endorsed by any game publisher.
