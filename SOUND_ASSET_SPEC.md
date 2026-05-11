# Echo Inn Sound Asset Spec

## Purpose

Sound in Echo Inn should make the user feel that they have entered a quiet night space. It should not feel like music, game skill feedback, notification sound, or ASMR performance.

The strongest direction is:

- low volume;
- long air;
- sparse detail;
- no obvious melody;
- no dramatic event;
- loopable without attention;
- close to real places, but slightly softened.

## Layers

### 1. Ambient Bed

Always-on room tone. This is the most important layer.

Recommended length:

- MVP: 45-90 seconds.
- Better production: 2-5 minutes.

Format:

- `ogg` and `mp3` for production.
- 44.1 kHz or 48 kHz.
- Stereo is preferred for ambience.
- Loudness target: around `-28 LUFS` to `-24 LUFS`.
- Peak below `-6 dB`.

Loop requirement:

- No obvious beginning or ending.
- No one-time event near the first or last 5 seconds.
- Avoid clear repeating patterns.

### 2. Sparse Environmental Events

Occasional details that make the room feel alive.

Recommended length:

- 0.5-4 seconds each.

Playback:

- Random interval, usually 20-90 seconds.
- Very low volume.
- Never stack too many events.

### 3. Interaction Feedback

Only for necessary UI or room interaction. Current product direction should use this lightly.

Recommended length:

- 0.15-1.2 seconds.

Style:

- Physical and soft.
- No UI beep.
- No success/failure sound.
- No exaggerated game feedback.

### 4. Transition Sound

Used when entering or leaving a room.

Recommended length:

- 1.5-4 seconds.

Style:

- Almost invisible.
- Can be a short swell of the target room ambience.
- Should feel like crossing a threshold, not a cinematic hit.

## Global Negative Prompt

Use this when generating with AI:

```text
no music, no melody, no vocals, no talking, no footsteps in foreground, no dramatic sound design, no horror, no jumpscare, no notification beep, no UI chime, no cinematic boom, no heavy reverb, no obvious loop, no birds, no insects, no cafe chatter, no crowd, no radio, no lyrics
```

## Weiyang: Late-Night Library

### Core Feeling

A warm old library at night. Rain is outside, not on top of the listener. The room is still, with paper, wood, lamp warmth, and distant rain against glass.

### Ambient Bed

Natural description:

```text
Interior of an old quiet library at midnight, soft rain outside a large window, warm desk lamp, old paper and wood feeling, very subtle room tone, occasional distant water on glass, no people, no talking, calm and slow, intimate but not ASMR.
```

AI generation prompt:

```text
Quiet old library interior at midnight, soft rain outside the window, warm desk lamp atmosphere, gentle room tone, faint paper-and-wood ambience, rain is distant and filtered by glass, peaceful, slow, sparse, loopable ambient sound, no music, no voices.
```

Suggested files:

- `weiyang_ambient_library_rain_loop.ogg`
- `weiyang_ambient_library_rain_loop.mp3`

Specs:

- Length: 90-180 seconds.
- Stereo width: medium, rain slightly left or outside, room tone centered.
- Loudness: `-28 LUFS` to `-25 LUFS`.
- Avoid: thunder, heavy rain, typing, chairs, obvious footsteps, page turning every few seconds.

### Sparse Events

`weiyang_page_turn_soft`

```text
A single soft old book page turning slowly in a quiet library, dry paper texture, close but gentle, no hand slap, no loud rustle.
```

Specs:

- Length: 0.8-1.8 seconds.
- Peak below `-10 dB`.
- Use every 45-120 seconds.

`weiyang_cup_set_down`

```text
A ceramic cup softly placed on a wooden library desk, warm and muted, no sharp clink.
```

Specs:

- Length: 0.4-1 second.
- Very low volume.

`weiyang_radiator_tick`

```text
A distant old radiator makes one or two tiny warm metal ticks in a quiet room.
```

Specs:

- Length: 0.5-2 seconds.
- Use rarely, every 90-180 seconds.

### Transition

`weiyang_enter`

```text
Rain outside grows slightly clearer for a moment, then softens into a warm library room tone, like stepping inside from a dark hallway.
```

Specs:

- Length: 2-4 seconds.
- Fade in from silence.
- No door slam.

`weiyang_leave`

```text
Warm library room tone gently lowers, rain remains for a moment, then fades into night air.
```

Specs:

- Length: 2-4 seconds.
- Fade out smoothly.

## Boming: Rooftop Before Dawn

### Core Feeling

Open air after rain. Cold but not hostile. Distant city below, wet concrete, light wind, a few drops from roof edges.

### Ambient Bed

Natural description:

```text
Rain-wet rooftop before dawn, light cold wind across open concrete, distant low city hum far below, occasional water drops from an edge, empty urban night, spacious and calm, no people, no traffic close-up.
```

AI generation prompt:

```text
Open rooftop after rain before dawn, gentle cold wind, distant low city ambience far below, wet concrete reflections, occasional tiny water drops, sparse and spacious ambient loop, lonely but calm, no music, no voices.
```

Suggested files:

- `boming_ambient_rooftop_wind_loop.ogg`
- `boming_ambient_rooftop_wind_loop.mp3`

Specs:

- Length: 90-240 seconds.
- Stereo width: wide.
- Wind should be soft and broad, not howling.
- Loudness: `-30 LUFS` to `-25 LUFS`.
- Avoid: strong storm wind, sirens, close cars, birds, insects, scary drones.

### Sparse Events

`boming_water_drop`

```text
One small water drop falls from a roof edge onto a shallow puddle on concrete, distant and soft.
```

Specs:

- Length: 0.3-0.8 seconds.
- Use every 30-100 seconds.

`boming_lighter_soft`

```text
A cheap metal lighter flicks once in open air, small spark, slightly muffled by wind, not sharp.
```

Specs:

- Length: 0.3-0.8 seconds.
- Use only when relevant.

`boming_far_train_or_plane`

```text
A very distant train or aircraft passes far below or above the city, low and barely noticeable.
```

Specs:

- Length: 6-18 seconds.
- Very low volume.
- Use rarely.

### Transition

`boming_enter`

```text
Indoor darkness opens into rooftop air, a small wind swell arrives first, then distant city hum settles underneath.
```

Specs:

- Length: 2-4 seconds.
- No dramatic whoosh.

`boming_leave`

```text
Wind thins out and the distant city hum falls away, like stepping back from the rooftop edge.
```

Specs:

- Length: 2-4 seconds.

## Fangxian: Convenience Store Entrance

### Core Feeling

Late-night convenience store entrance. White light behind glass, fridge hum inside, empty street outside, occasional door motor or soft car pass. Casual and ordinary.

### Ambient Bed

Natural description:

```text
Outside a small convenience store very late at night, cold white light through glass doors, low fridge hum from inside, quiet empty street, occasional distant car, soft automatic door motor far inside, no customers, no chatter.
```

AI generation prompt:

```text
Late-night convenience store entrance, low refrigerator hum behind glass, quiet empty street ambience, cold white store light, occasional distant car passing softly, sparse automatic door motor detail, ordinary and calm, no music, no voices.
```

Suggested files:

- `fangxian_ambient_storefront_loop.ogg`
- `fangxian_ambient_storefront_loop.mp3`

Specs:

- Length: 90-180 seconds.
- Stereo width: medium.
- Fridge hum should be low and stable but not tiring.
- Loudness: `-29 LUFS` to `-24 LUFS`.
- Avoid: cafe crowd, cash register, loud traffic, background music, store announcements.

### Sparse Events

`fangxian_can_open_soft`

```text
A canned coffee opens softly, small pull-tab click and a tiny hiss, close but not loud.
```

Specs:

- Length: 0.5-1.2 seconds.
- Physical, dry, not game-like.

`fangxian_auto_door`

```text
A convenience store automatic sliding door opens and closes softly in the background, with a faint motor and air movement, no loud bell.
```

Specs:

- Length: 2-4 seconds.
- Use every 60-180 seconds.

`fangxian_cat_soft`

```text
A quiet stray cat makes a small short meow or sleepy purr near the storefront, natural and restrained.
```

Specs:

- Length: 0.5-2 seconds.
- Use rarely.
- Avoid cute cartoon cat sounds.

`fangxian_far_car`

```text
A single distant car passes on a wet late-night street, soft tires, no engine roar.
```

Specs:

- Length: 4-10 seconds.
- Very low volume.

### Transition

`fangxian_enter`

```text
Cold store hum gradually comes into focus, with a tiny can or door detail far away, like arriving at a lit storefront at night.
```

Specs:

- Length: 2-4 seconds.

`fangxian_leave`

```text
The refrigerator hum and street tone sink back into the night, leaving only a faint empty street.
```

Specs:

- Length: 2-4 seconds.

## File Naming

Recommended structure:

```text
public/audio/ambience/weiyang/library_rain_loop.ogg
public/audio/ambience/boming/rooftop_wind_loop.ogg
public/audio/ambience/fangxian/storefront_loop.ogg
public/audio/events/weiyang/page_turn_soft.ogg
public/audio/events/boming/water_drop.ogg
public/audio/events/fangxian/can_open_soft.ogg
public/audio/transitions/weiyang/enter.ogg
public/audio/transitions/weiyang/leave.ogg
```

## Production Checklist

Before using any asset:

- Listen on phone speakers at low volume.
- Listen with cheap earbuds.
- Check if the loop becomes annoying after 3 minutes.
- Check if one event attracts too much attention.
- Check that the sound still feels good under dialogue text.
- Normalize all assets so no single room is much louder than the others.

## Minimal MVP Asset List

If sourcing only the minimum:

```text
weiyang_ambient_library_rain_loop
boming_ambient_rooftop_wind_loop
fangxian_ambient_storefront_loop
weiyang_page_turn_soft
boming_water_drop
fangxian_can_open_soft
shared_enter_soft
shared_leave_soft
```

This is enough to make the app feel much more real without making the sound system too complicated.
