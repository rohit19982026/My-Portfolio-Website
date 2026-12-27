/**
 * How light bends at the rim of the dock: red shifts sideways, green shifts up
 * and down, grey stays put. Drawn for the dock's exact size, 248 by 64, corner 26.
 */
const RIM_MAP =
  "data:image/png;base64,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";

export default function GlassLens() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden>
      <filter
        id="lens"
        x="0"
        y="0"
        width="248"
        height="64"
        filterUnits="userSpaceOnUse"
        colorInterpolationFilters="sRGB"
      >
        <feImage href={RIM_MAP} x="0" y="0" width="248" height="64" preserveAspectRatio="none" result="map" />
        <feDisplacementMap in="SourceGraphic" in2="map" scale="34" xChannelSelector="R" yChannelSelector="G" />
        {/* The blur has to happen here. It fades out towards the edges, which let the page show
            through sharp, so the last step makes the result solid again. */}
        <feGaussianBlur stdDeviation="9" />
        <feComponentTransfer>
          <feFuncA type="linear" slope="0" intercept="1" />
        </feComponentTransfer>
      </filter>
    </svg>
  );
}
