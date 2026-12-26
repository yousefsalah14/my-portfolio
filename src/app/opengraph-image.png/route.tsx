import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import profile from "@data/profile.json";
import portfolio from "@data/portfolio-context.json";
import { site } from "@/config/site";
import { shareImage } from "@/lib/seo";

export const dynamic = "force-static";

const ringDiameters = [340, 412, 490, 576, 688];
const ringCenter = { x: 926, y: 330 };

export async function GET() {
  const { background } = portfolio.design_direction.colors;
  const { sharePortrait } = portfolio.design_direction.character;
  const character = await readFile(join(process.cwd(), "public", sharePortrait.slice(1)));

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: background,
        backgroundImage: `linear-gradient(108deg, ${background} 46%, #103038 100%)`,
        color: "#f5f5f2",
      }}
    >
      {ringDiameters.map((diameter) => (
        <div
          key={diameter}
          style={{
            position: "absolute",
            left: ringCenter.x - diameter / 2,
            top: ringCenter.y - diameter / 2,
            width: diameter,
            height: diameter,
            borderRadius: diameter / 2,
            border: "2px solid #365550",
          }}
        />
      ))}

      <div
        style={{
          position: "absolute",
          top: 76,
          bottom: 76,
          left: 76,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 25 }}>
          <span style={{ width: 12, height: 12, backgroundColor: "#1eaa98" }} />
          <span>{site.url.hostname}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ fontSize: 86, fontWeight: 700, letterSpacing: -4, lineHeight: 1 }}>
            {profile.display_name}
          </div>
          <div style={{ fontSize: 38, fontWeight: 600, color: "#49cebb" }}>{profile.title}</div>
        </div>

        <div style={{ display: "flex", gap: 10, fontSize: 25, color: "#b9bbb7" }}>
          <span>{profile.current_company.name}</span>
          <span>·</span>
          <span>{profile.location.city}, {profile.location.country}</span>
        </div>
      </div>

      <img
        src={`data:image/png;base64,${character.toString("base64")}`}
        alt=""
        width={584}
        height={584}
        style={{ position: "absolute", top: 46, right: 8 }}
      />
    </div>,
    { width: shareImage.width, height: shareImage.height },
  );
}
