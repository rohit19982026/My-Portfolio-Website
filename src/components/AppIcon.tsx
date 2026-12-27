import { FaGoogleDrive, FaLinkedinIn, FaSalesforce } from "react-icons/fa6";
import { IoCall, IoDocumentText, IoMail } from "react-icons/io5";
import { SiZoom } from "react-icons/si";

/** How each logo sits on its tile. The files are in public/icons, credits in the README there. */
const tiles = {
  github: { label: "GitHub", tile: "bg-linear-to-b from-[#3a3f47] to-[#14171b]", logo: "size-[64%]" },
  claude: { label: "Claude", tile: "bg-linear-to-b from-[#e08a6b] to-[#cf6a48]", logo: "size-[62%]" },
  "claude-code": { label: "Claude Code", tile: "bg-[#f3efe6]", logo: "size-[68%]" },
  snowflake: { label: "Snowflake", tile: "bg-white", logo: "size-[62%]" },
  aws: { label: "AWS", tile: "bg-linear-to-b from-[#36465c] to-[#1c2738]", logo: "size-[66%]" },
  azure: { label: "Azure", tile: "bg-white", logo: "size-[62%]" },
  jira: { label: "Jira", tile: "bg-white", logo: "size-[58%]" },
  slack: { label: "Slack", tile: "bg-white", logo: "size-[56%]" },
  supabase: { label: "Supabase", tile: "bg-linear-to-b from-[#34383d] to-[#17191c]", logo: "size-[58%]" },
  vercel: { label: "Vercel", tile: "bg-linear-to-b from-[#34383d] to-black", logo: "size-[50%]" },
  phdata: { label: "phData", tile: "bg-linear-to-br from-[#7db5aa] to-[#4f7f7f]", logo: "size-[72%]" },
  bt: { label: "BT", tile: "bg-linear-to-b from-[#7a2be0] to-[#5514b4]", logo: "size-[66%]" },
} as const;

/** Single-colour icons, from react-icons (Font Awesome, Ionicons and Simple Icons). */
const glyphs = {
  linkedin: { tile: "bg-linear-to-b from-[#1b7ddb] to-[#0a5cb0] text-white", Glyph: FaLinkedinIn },
  call: { tile: "bg-linear-to-b from-[#6ff27d] to-[#0fc22f] text-white", Glyph: IoCall },
  mail: { tile: "bg-linear-to-b from-[#3fc3ff] to-[#1476f2] text-white", Glyph: IoMail },
  resume: { tile: "bg-linear-to-b from-white to-[#e6eaf1] text-[#e5482f]", Glyph: IoDocumentText },
  zoom: { tile: "bg-linear-to-b from-[#3d8bff] to-[#0b5cff] text-white", Glyph: SiZoom },
  drive: { tile: "bg-white text-[#1a9c5b]", Glyph: FaGoogleDrive },
  salesforce: { tile: "bg-white text-[#00a1e0]", Glyph: FaSalesforce },
};

export type AppName = keyof typeof tiles;

/** A brand logo as an iPhone app icon. */
export default function AppIcon({
  name,
  size = 44,
  decorative = false,
}: {
  name: AppName | keyof typeof glyphs;
  size?: number;
  decorative?: boolean;
}) {
  const box = { width: size, height: size };
  if (name in glyphs) {
    const { tile, Glyph } = glyphs[name as keyof typeof glyphs];
    return (
      <span style={box} className={`app-icon ${tile}`} aria-hidden>
        <Glyph className="size-[60%]" />
      </span>
    );
  }
  const { label, tile, logo } = tiles[name as AppName];
  return (
    <span style={box} className={`app-icon ${tile}`} aria-hidden={decorative || undefined}>
      {/* Small local SVGs, which next/image would pass through untouched. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/icons/${name}.svg`} alt={decorative ? "" : label} className={`${logo} object-contain`} />
    </span>
  );
}
