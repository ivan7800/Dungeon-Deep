# Dungeon Deep — 5.2.1 Graphics Preflight

This package preserves the playable 5.2 release. It is not a new premium graphics edition: there are no new models or textures. It fixes and improves the preparation and validation of the experimental Three.js r180 build.

## Windows (Node.js 22 and Python 3)

1. Extract the entire ZIP into a writable folder.
2. Double-click `Preparar-Arte-Windows.bat`. It attempts to use the local exact Three.js package, or npm if the package is missing. A log is saved as `Preparacion-Three.log`.
3. If successful, run `Jugar-Three-Windows.bat` and open http://localhost:8081. Classic fallback: `Jugar-Windows.bat` (port 8080). The distinct ports have separate browser storage; export/import JSON to transfer saves.

If DNS/npm fails, on a connected computer run `npm pack three@0.180.0 --ignore-scripts`. Transfer the resulting official `three-0.180.0.tgz` to the extracted folder beside package.json. Run the same preparation BAT; it uses the local archive in offline mode. Do not download untrusted replacement modules. The archive is not included in this ZIP. An optional expected SHA256 from a trusted source can be supplied from PowerShell:

```powershell
npm run prepare:three -- --tarball .\three-0.180.0.tgz --sha256 <EXPECTED_SHA256>
```

Replace the placeholder with the actual expected digest. The printed digest alone establishes identity, not authenticity. The installer does not change DNS, firewall, registry, or global software. It runs npm without lifecycle scripts.

## Linux

`bash preparar-arte-linux.sh` then `bash jugar-three-linux.sh`. The same local archive is recognized. `--offline` attempts the existing npm cache and fails if the package is not available.

## Validation

`npm run test:prepare-three`, `npm run test:three-contract`, `npm run test:original-art`, `npm run test:three-runtime` (requires actual successful Three build). `python -m pip install playwright==1.57.0` and `python -m playwright install chromium` install browser-test tooling if authorized; then `python smoke-browser.py --three --materials-slice --captures three-captures` tests an actual browser. The browser test requires decoded PBR maps, a first Three draw call, movement input, menus, save export/import, settings and offline reload. It records JS/console errors and local HTTP errors. This is a smoke test, not a quality certificate. The workflows can run these gates when uploaded to an authorized GitHub repository; no repository has been created or modified here.

The local package, runtime import and actual GLB parse must pass before the new dist-three replaces an earlier build. A temporary triangle is used only as a loader test; it is not artwork. The 4 existing materials can coexist with further assets; their individual receipts remain checked.

## Current evidence and limitations

See TEST-RESULTS-PREFLIGHT.txt. Original ZIP SHA256 is recorded in QA.md. npm online: EAI_AGAIN; offline: ENOTCACHED. Official raw source was visible on GitHub but binary transfer failed. Three.js was not installed or run. Chromium: ERR_BLOCKED_BY_ADMINISTRATOR. No Blender/REA. No new visual quality, GLB character, PBR rendering or Windows/Steam Deck verification. Existing native captures are from 5.2 and are not new evidence. All 79 missing catalog slots remain: 32 creatures, 19 weapons, 28 materials. No campaign rerun; gameplay source remains unchanged.
