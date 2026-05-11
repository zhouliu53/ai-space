# Sound Test Plan

## Goal

Verify that the sound layer supports the feeling of entering a quiet place, without breaking the low-pressure companion mood.

## Current Choice

The MVP now uses generated, layered WAV files as the primary sound assets:

```text
public/audio/
```

Why:

- The public recording path was unstable on the server because remote sources rate-limited downloads.
- Real recordings were inconsistent in mood, length, volume, and semantic fit.
- Procedural layered ambience gives us stable deployment, controlled loudness, and predictable loops.

The browser-side synthetic WebAudio layer is kept only as an emergency fallback if file playback fails.

## Generate

```bash
npm run assets:audio
```

This creates:

- Three ambient loops, about 36 seconds each.
- Ten short interaction effects.
- `public/audio/MANIFEST.json` with loudness and size metrics.

## Automated Check

```bash
npm run test:audio
```

The script validates:

- every file is a valid WAV;
- ambient files are small enough for MVP H5;
- ambient RMS is quiet enough for late-night use;
- ambient loop seams are below threshold;
- effects are not empty or silent.

## Manual Listening Checklist

1. Enter Weiyang. Rain should feel soft and present, not like white noise.
2. Enter Boming. Wind should feel open and low, with enough empty space.
3. Enter Fangxian. Hum should feel like fridge/street ambience, not music.
4. Toggle sound off. All ambient and effects should stop.
5. Toggle sound on again while inside a room. The correct room ambience should restart.
6. Trigger every action icon. Effects should be short and physical, not gamey.
7. Switch rooms. Previous ambience should stop before the next ambience starts.
8. Leave the room. Ambient sound should stop.

## Acceptance

- Ambient is noticeable only in a quiet environment.
- Effects are tactile and brief.
- No obvious click occurs when ambient loops repeat.
- Audio does not compete with character text.
- Browser autoplay is respected: sound starts only after user interaction.

## Later Production Upgrade

For a polished paid or public release, replace individual layers with licensed field recordings or AI-generated stems, while keeping the same filenames and the same `test:audio` contract.
