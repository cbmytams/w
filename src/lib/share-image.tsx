import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Share image (Open Graph and Twitter), drawn from the brand guidelines:
// ivory paper, ink logo, the signature with a single orange accent, the
// descriptor. Assets are read once at module scope; the routes that use this
// are statically generated at build time.

// Paths are written out in full so the build can see which files to keep.
const [outfitSemiBold, plusJakartaMedium, logoSvg] = await Promise.all([
  readFile(join(process.cwd(), "assets/share-image/Outfit-SemiBold.ttf")),
  readFile(
    join(process.cwd(), "assets/share-image/PlusJakartaSans-Medium.ttf")
  ),
  readFile(
    join(process.cwd(), "assets/share-image/wafia-logo-encre.svg"),
    "base64"
  ),
]);

const logoSrc = `data:image/svg+xml;base64,${logoSvg}`;

const IVORY = "#f5f5f2";
const INK = "#19201e";
const ORANGE = "#c94426"; // large text on a light ground only
const GREY = "#6c706b";
const RULE = "#19201e24"; // ink at 14 %

// The logo file keeps about 5 % of empty space left of the drawing: the image
// is pulled back by that much so the wordmark lines up with the text.
const LOGO_HEIGHT = 64;
const LOGO_WIDTH = Math.round(LOGO_HEIGHT * (710.656 / 231.424));
const LOGO_OFFSET = -Math.round(LOGO_WIDTH * 0.05);

export function renderShareImage(size: { width: number; height: number }) {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "68px 80px 64px",
        background: IVORY,
        color: INK,
        fontFamily: "Plus Jakarta Sans",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- next/og renders plain <img>, not next/image */}
      <img
        src={logoSrc}
        alt=""
        width={LOGO_WIDTH}
        height={LOGO_HEIGHT}
        style={{ marginLeft: LOGO_OFFSET }}
      />

      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontFamily: "Outfit",
            fontWeight: 600,
            fontSize: 104,
            lineHeight: 1.04,
          }}
        >
          <span>Des idées à leur</span>
          <span style={{ color: ORANGE }}>diffusion.</span>
        </div>

        <div
          style={{
            display: "flex",
            height: 1,
            marginTop: 40,
            background: RULE,
          }}
        />

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 26,
            fontSize: 26,
            fontWeight: 500,
          }}
        >
          <span style={{ color: GREY }}>
            Influence / Création / Production / Ads
          </span>
          <span>wafia.fr</span>
        </div>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Outfit", data: outfitSemiBold, style: "normal", weight: 600 },
        {
          name: "Plus Jakarta Sans",
          data: plusJakartaMedium,
          style: "normal",
          weight: 500,
        },
      ],
    }
  );
}
