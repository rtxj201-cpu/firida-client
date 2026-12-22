# Firida Client

Desktop launcher prototype built with Electron, React and Vite.

## Run

1. Install Node.js 20 or newer.
2. In this folder run `npm install`.
3. Run `npm run dev`.

`npm run build` builds the UI. `npm run dist:win` creates a local Windows installer. To publish a release, bump the app version on `main`, then create a `release/*` branch from it. GitHub Actions creates the matching version tag, builds the NSIS installer and publishes the installer plus updater metadata to GitHub Releases.

Version 0.1.4 serves the production UI through a local loopback HTTP server, packages the compiled renderer assets, and caches Fabric profile metadata for faster repeat launches.

The 0.1.4 release also records renderer load failures in `%APPDATA%/firida-client/firida-startup.log`.

## Current scope

- Named Minecraft builds with independent game folders, selected version and Vanilla, Fabric, or Forge loader.
- Modrinth search and per-build mod management. New mods are enabled by default; disabled mods are kept outside the active `mods` folder.
- Snowfall in the launcher, configurable from Settings or the sidebar.
- GitHub release checks with changelog and restart-to-install update flow.
- Game start uses Minecraft Launcher Core with a local offline profile. Online Microsoft authentication is not integrated yet.
- CurseForge requires API access and is shown as a future integration.

The UI is inspired by the project linked in the request: https://github.com/MiguVT/migurinth/releases/tag/v0.10.27-138


