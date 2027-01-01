import sharp from "sharp";
for (const n of [192, 512])
  await sharp({ create: { width: n, height: n, channels: 4, background: "#ffffff" } })
    .composite([
      {
        input: await sharp("apps/web/public/logo.svg")
          .resize(Math.round(n * 0.77))
          .png()
          .toBuffer(),
      },
    ])
    .png()
    .toFile("apps/web/public/icon" + n + ".png");
