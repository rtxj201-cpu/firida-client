# Firida Client

Desktop launcher prototype built with Electron, React and Vite.

## Run

1. Install Node.js 20 or newer.
2. In this folder run `npm install`.
3. Run `npm run dev`.

`npm run build` builds the UI. `npm run dist:win` creates a local Windows installer. To publish a release, bump the app version on `main`, then create a `release/*` branch from it. GitHub Actions creates the matching version tag, builds the NSIS installer and publishes the installer plus updater metadata to GitHub Releases.

Version 0.1.2 serves the production UI through a local loopback HTTP server so Chromium can load Vite's module assets reliably from the packaged app.

The 0.1.2 release also records renderer load failures in `%APPDATA%/firida-client/firida-startup.log`.

## Current scope

- Launcher screens for home, versions, memory and local nickname.
- Version list includes Minecraft 1.21.11 and selected older releases.
- Modrinth search and downloading compatible mod files to `%APPDATA%/FiridaClient/mods`.
- Game start uses Minecraft Launcher Core with an offline profile. Online Microsoft authentication and a mod loader (Fabric/Forge/NeoForge) are not integrated yet, so downloaded mods are not loaded by the current launch flow.
- CurseForge requires API access and is shown as a future integration.

The UI is inspired by the project linked in the request: https://github.com/MiguVT/migurinth/releases/tag/v0.10.27-138

