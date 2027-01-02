import sharp from "sharp";

for (const n of [192, 512]) {
  await sharp("apps/web/public/logo.svg")
    .resize(n)
    .png()
    .toFile("apps/web/public/icon" + n + ".png");
}
