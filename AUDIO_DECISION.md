# Echo Inn Audio Decision

## Goal

The app needs subtle, realistic-feeling sound, not obvious test tones. Audio should make each room feel inhabited while staying quiet enough for late-night use.

## Options Tested

### Public real recordings

Pros:
- Natural texture.
- Good for future polish when each file is hand-picked and edited.

Cons found during implementation:
- Source download is unstable from the server because Wikimedia sometimes rate-limits the IP.
- Files vary a lot in loudness, duration, ambience, and emotional fit.
- Some clips are semantically close but not exact, such as restaurant ambience standing in for a convenience store.
- Editing and licensing review would slow the MVP.

Decision: keep as a later enhancement path, not the default MVP audio.

### Procedural layered ambience

Pros:
- Fully controllable mood, loudness, duration, and loop behavior.
- Small enough for H5 and repeatable during deployment.
- Can be tuned per persona: library rain, rooftop wind, convenience-store hum.
- No external source failure during production deployment.

Cons:
- It is not a field recording, so it must avoid obvious synthetic tones.
- Needs careful volume and loop testing.

Decision: use procedural layered WAV as the default audio for MVP.

## Current Implementation

Primary audio is generated into:

```text
public/audio/
```

The generator is:

```text
scripts/generate-audio-assets.mjs
```

The test is:

```text
scripts/audio-smoke.mjs
```

## Usage In App

- Ambient loops are around 36 seconds to avoid repetitive short loops.
- Ambient tracks are mono WAV at 22050 Hz for compatibility and controlled size.
- Interaction effects are short WAV files and play only after a user click.
- Browser autoplay rules still apply: room entry or a click unlocks audio.

## Selected Sound Direction

### Weiyang

Library rain:
- rain mist
- fine window rain
- soft room hum
- occasional distant page movement

### Boming

Rooftop wind:
- low wind body
- city low hum
- intermittent drips
- far mechanical tone

### Fangxian

Convenience-store exterior:
- fridge compressor hum
- low street noise
- rare door chime
- distant car sweep
- small can-like metal detail

## Acceptance Checks

Run:

```bash
npm run assets:audio
npm run test:audio
```

The smoke test verifies:

- WAV headers are valid.
- Ambient files are not too large for MVP H5.
- Ambient RMS stays low enough for late-night use.
- Ambient loop seam is below the configured threshold.
- Effects are audible and not empty.

## Later Upgrade

For production polish, replace individual layers with licensed studio/field recordings or AI-generated audio stems, then keep the same file names and smoke-test contract.
