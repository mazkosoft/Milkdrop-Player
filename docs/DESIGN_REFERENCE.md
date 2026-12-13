# Aero UI reference

Visual reference: [Ingan121/WMPotify](https://github.com/Ingan121/WMPotify), revision `6aa2b5f0b40fdfc596590a6f4c473cffac65ee4a`.

The Now Playing screenshots informed the compact title/navigation strip, continuous Aero shell, light dense playlist, inset visualization area and unified lower player bar. The existing page controls and visualizer remain the implementation base.

Relevant reference source areas are `theme/src/ui/frame.scss`, `topbar.scss`, `playerbar.scss`, `theme/src/pages/nowplaying.scss` and `theme/src/panels/queue.scss`.

The layout, frame gradients, navigation, light playlist and glass bar in this project were implemented independently in CSS. No WMPotify bitmap resources, compiled theme bundles, screenshots or source snippets are shipped in this repository. Existing wmp-svg assets retain the separate permission status in THIRD_PARTY_NOTICES.md.

WMPotify's MIT grant excludes files matched by its [.licignore](https://github.com/Ingan121/WMPotify/blob/6aa2b5f0b40fdfc596590a6f4c473cffac65ee4a/.licignore), including `theme/src/resources` and `theme/dist`. Visual reference does not imply those assets may be redistributed.

The deep-black shell and curved footer background in `chrome-dark.svg` are independently authored vector geometry. They use neutral gray/violet highlights rather than an Aero blue tint.
