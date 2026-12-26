import type { APIRoute } from "astro";
import sharp from "sharp";
import favicon from "../../public/favicon.svg?raw";

/** The icon of the course on a phone's home screen: the favicon, square, because the phone rounds the corners itself. */
export const GET: APIRoute = async () => {
  const svg = favicon.replace(' rx="9"', "");
  const png = await sharp(new TextEncoder().encode(svg), { density: 405 }).resize(180, 180).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
