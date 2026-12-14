# Starfruit Carousel

A screenshot carousel for React with mouse drag, keyboard navigation, and a full-screen viewer. It includes a Next.js entry that uses `next/image`. Styles ship as a separate CSS file; Tailwind is optional.

## Install

```sh
npm install starfruit-carousel
```

## React

```tsx
import { StarfruitCarousel } from "starfruit-carousel";
import "starfruit-carousel/style.css";

<StarfruitCarousel
  name="My project"
  images={[
    { src: "/screenshots/home.png", caption: "Home screen", width: 1600, height: 1000 },
    { src: "/screenshots/settings.png", caption: "Settings", width: 1600, height: 1000 },
  ]}
/>
```

## Next.js

Import `NextStarfruitCarousel` from `starfruit-carousel/next` to render images through `next/image`. The standard entry uses native `<img>`, so projects without Next.js do not need it installed. Import the CSS once in your app layout or global stylesheet.

```tsx
import { NextStarfruitCarousel } from "starfruit-carousel/next";
import "starfruit-carousel/style.css";

<NextStarfruitCarousel name="My project" images={screenshots} />
```

The Next.js entry is a Client Component. Pass serializable image data from a Server Component. For remote images, configure `images.remotePatterns` in your Next.js app.

## Customize

`className` applies to the root. `classes` accepts Tailwind or CSS class names for `root`, `rail`, `slide`, `trigger`, `image`, `caption`, `expandIcon`, `controls`, `arrow`, `backdrop`, `viewer`, `viewerImage`, `viewerCaption`, `viewerCount`, and `viewerControl`.

```tsx
<StarfruitCarousel
  name="My project"
  images={screenshots}
  classes={{ trigger: "rounded-lg border border-neutral-300", caption: "text-sm italic", arrow: "bg-neutral-200" }}
  showCaptions={false}
  showViewerCaptions={true}
  style={{ "--starfruit-gutter": "24px", "--screenshot-height": "360px" } as React.CSSProperties}
/>
```

`showCaptions` hides captions below slides, while `showViewerCaptions` controls captions in the full-screen viewer. `--starfruit-gutter` extends the rail beyond the component's content area; it defaults to `0px`. `--screenshot-height` controls thumbnail height.

If you use another image component, pass `renderImage` to the standard entry. It receives `src`, `alt`, `width`, `height`, `sizes`, `className`, and `loading`.

## Publish

The GitHub Actions workflows run the build and package check on pushes to `main` and pull requests. A `v*` tag publishes the matching `package.json` version to npm using [trusted publishing](https://docs.npmjs.com/trusted-publishers/). The release workflow needs no npm token.

For a **new npm package**, publish `0.1.0` once with an interactive npm login. npm requires the package to exist before a trusted publisher can be configured:

```sh
npm ci
npm pack --dry-run
npm login
npm publish
```

Then open the package's **Settings → Trusted publishing** on npmjs.com and add a GitHub Actions publisher with your exact GitHub owner, repository name, and workflow filename `publish.yml`. Enable direct `npm publish` for this publisher. The workflow must be in `.github/workflows/publish.yml` on GitHub. No environment name is used. Complete the first trusted publish within two days of adding this connection, or npm expires it.

For each later release, update the version on `main` and push its tag:

```sh
npm version patch # or minor / major
git push origin main --follow-tags
```

The tag must equal `v` plus the version in `package.json`. The release workflow verifies this before publishing. Check the GitHub Actions run and the new version on npm. For added security after the trusted release succeeds, npm's **Publishing access** can be set to **Require two-factor authentication and disallow tokens**; trusted publishing continues to work.
