# RoadRescue NG

A responsive roadside assistance website preview for Nigerian drivers, built with React 19, TypeScript, Vite, Tailwind CSS v4, and BoardUI components. Its website layout includes global navigation, a service directory, a three-step request flow, request-history and account placeholders, dark mode, and a request-status preview.

## Run locally

```sh
npm install
npm run dev
```

Check the production bundle and lint:

```sh
npm run build
npm run lint
```

`npm run typecheck` runs strict TypeScript checks without emitting files. The production build runs this check before Vite creates the bundle.

## UI system

BoardUI foundations and shared theme styles live in `src/styles/`; application color and font overrides are in `src/tokens.css`. The interface uses the RescueNaija reference’s forest-green and gold palette, with cream surfaces and ink-dark night mode. Emergency calls remain red, and WhatsApp keeps its recognizable brand green. Tailwind CSS v4 is compiled through the Vite plugin. Reusable BoardUI components live under `src/components/base/`, while RoadRescue-specific sections and cards live in `src/components/`.

## Frontend structure

```text
src/
  components/
    base/
      buttons/
      input/
      radio/
    Icon.tsx
    LocationPreview.tsx
    RoadsidePhoto.tsx
    RequestPreviewButton.tsx
    ServiceCard.tsx
    StatusTimeline.tsx
    WhatsAppFloat.tsx
  App.tsx
  RescueExperience.tsx
  index.css
  styles/
    globals.css
    theme.css
    typography.css
  tokens.css
  types.ts
  main.tsx
tsconfig.json
public/
  manifest.webmanifest
  roadrescue-mark.svg
  roadside-tyre-change.jpg
  sw.js
```

The home screen uses a locally bundled, optimized roadside tyre-change photo from [Pexels](https://www.pexels.com/photo/man-in-blue-and-white-striped-dress-shirt-and-brown-pants-sitting-on-wheel-chair-9518243/), so it loads without a third-party image request. Search filters the service tiles, and the optional vehicle size is carried into the request preview as context; it does not change the estimate. The site navigation provides Home, History, Payments, and Account, while emergency calling and WhatsApp remain easy to reach. The home page includes an interactive OpenStreetMap map: tap to place a pin, drag it to adjust, or request device GPS. The map uses public OpenStreetMap tiles and attribution, requires an internet connection, and does not provide geocoding or live responder tracking. Price ranges are illustrative NGN estimates and should be confirmed against local partner rates.

The request tracker is intentionally a preview: it does not create a dispatch, contact a mechanic, or transmit location. History, account, and payments are not connected. Connect the website to request and partner APIs before presenting a request as submitted. The production build registers a lightweight service worker that caches the site shell and same-origin assets after first visit; GPS and WhatsApp still require network/device support.

The theme follows the device preference on first visit and can be changed with the header toggle. The selection is saved in local storage and applies BoardUI's `.dark` theme.
