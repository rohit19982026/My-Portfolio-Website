This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Intro video

When it is switched on, the home page plays `public/video/intro.mp4` with captions from `public/video/intro.vtt`. `public/video/intro-poster.webp` is the picture shown before it plays.
The clip there now is a 68-second animated story about Rohit, for use until he records his own. The narrator is a stock ElevenLabs voice ("Bunty"), not his voice, and the music was made in code. The voice was made on ElevenLabs' free plan, which allows [non-commercial use only and asks for "elevenlabs.io" in the title](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform). The credit is in the file's title, the player's label and the last caption, so keep it while this voice is in use. To use the real one, replace all three files and keep the names. `INTRO_READY` in `src/lib/content.ts` is `false` for now, which hides every play button and shows only the photo with an "Email me" button. Set it to `true` once his own clip is in.

Film it upright, with the face in the upper middle. The page shows the top square of the frame in a circle, so keep the hair just below the top edge and the corners empty. This makes a file of about 10 MB for 60 seconds:

```bash
ffmpeg -i recording.mov -vf "scale=720:-2,crop=720:900:0:(ih-900)/3" -c:v libx264 -crf 23 -maxrate 1200k -bufsize 2400k -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart public/video/intro.mp4
# The picture shown before it plays: the first frame, cut to the same square
ffmpeg -i public/video/intro.mp4 -vf "crop=iw:iw:0:0,scale=640:-2" -frames:v 1 -c:v libwebp -quality 88 public/video/intro-poster.webp
```

The picture is shown as a circle, set in `src/components/IntroPlayer.tsx`. The video shrinks into the corner as the page scrolls and keeps playing on the next page. Its sizes and movement are in `src/app/globals.css` under "Travelling video".

The browser only downloads it when someone presses play. The words and numbers on both pages are in `src/lib/content.ts`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
