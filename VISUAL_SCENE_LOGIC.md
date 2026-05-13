# Scene Vitality Logic

This file records the visual rules that make the spaces feel alive without turning them into busy animation-heavy scenes.

## Core Principles

1. Base background first.
   Every room starts from one stable background image that already carries most of the atmosphere.

2. State changes beat continuous motion.
   A place should feel like it has changed a little, not like it is constantly performing for the user.

3. Sparse motion only.
   Visible changes should be slow, low-frequency, and easy to ignore when the user wants stillness.

4. Scene truth must stay consistent.
   If sound, subtitles, AI lines, and visual state point to the same thing, the room feels trustworthy.

5. Runtime cues should not jump.
   We avoid obvious sliding or popping for anchored props. If a prop changes position, it should usually happen between visits, not in front of the user.

## Shared System

- Persistent scene state lives in `records.sceneState` and `records.visualState`.
- Entering a room may refresh long-lived visual state if its TTL has expired.
- While staying in a room, only subtle cues are allowed:
  - light getting a little brighter
  - cloud preset changing
  - a soft door-light pulse
- Major position changes should happen on room entry, not mid-session.

## Weiyang

- Stable background: library by the rain window.
- Long-lived prop state: `booksLevel` with `0`, `1`, `2`.
- Runtime cue: lamp glow can drift from `normal` to `bright` for a few seconds, then settle back.
- Ambient detail layers:
  - a faint window sheen that shifts very slowly
  - a warm desk-side ember glow that breathes below the main lamp

Rules:
- Books may change only after hours have passed, and only when re-entering the room.
- The lamp may breathe a little during a stay.
- No large object should visibly slide across the room.
- Added detail should feel like warm indoor stillness, not visible animation.

## Boming

- Stable background: standing by the rooftop railing.
- Long-lived prop state: `cloudPreset` with `1`, `2`, `3`.
- Runtime cue: cloud layers drift slowly at different speeds; distant city light can shimmer softly.
- Ambient detail layers:
  - a horizon haze band that rises and falls almost imperceptibly
  - a wet-railing / puddle sheen that shifts with the cloud preset

Rules:
- The background must match the written persona: outdoor rooftop, railing, cold air, no indoor elements.
- Cloud preset may update between visits or as a subtle long-interval cue.
- Movement should read as weather, not as a foreground animation effect.
- Added detail should feel like atmosphere and reflected light, not decorative particles.

## Fangxian

- Stable background: convenience-store entrance with Fangxian sitting outside.
- Stable background asset now uses a dedicated no-cat base image.
- Long-lived prop state: `catPosition`.
- The cat itself is a scene-matched semi-cartoon transparent sprite sheet of the same black-and-white stray cat in multiple poses.
- Runtime cue: the doorway cold light may brighten briefly.
- Ambient detail layers:
  - a vending-machine spill glow that hums gently
  - a soft floor shadow under the cat so it feels grounded in the wet pavement

Rules:
- Cat position changes are persistent and use a TTL. The cat should not wander across the screen during a stay.
- Cat pose is tied to location through the sprite sheet so it still reads as the same cat:
  - `under_lamp`: upright, looking up
  - `by_wall`: sitting and looking sideways
  - `near_door`: standing profile
  - `near_fangxian`: loaf/resting pose
  - `shadow`: crouched, lower-contrast pose
- Position changes should happen between visits, not as an on-screen drift.
- The cat should be slightly darker and quieter than the store lights. It is part of the scene, not the focal mascot.

## Why This Works

- The scene keeps breathing even when the user says nothing.
- The user can notice changes without feeling interrupted by them.
- Visual state supports sound and AI instead of competing with them.
- Performance stays good because most of the effect comes from CSS opacity, transforms, and a few state switches rather than heavy rendering.
