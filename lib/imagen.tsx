import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { Diseno } from "./diseno";
import { dibuja } from "./dibujo";

export async function imagen(d: Diseno, titulo: string) {
  const letra = await readFile(join(process.cwd(), "assets/titulo.ttf"));
  const src = "data:image/svg+xml;base64," + Buffer.from(dibuja(d)).toString("base64");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} width={1200} height={630} alt="" />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 104, background: "#c4122f", color: "#fff", display: "flex", alignItems: "center", padding: "0 44px", fontFamily: "Titulo", fontSize: 58 }}>{titulo}</div>
      </div>
    ),
    { width: 1200, height: 630, fonts: [{ name: "Titulo", data: letra, weight: 700 }], headers: { "Cache-Control": "public, max-age=86400, s-maxage=31536000, immutable" } },
  );
}
