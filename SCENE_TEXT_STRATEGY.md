# Scene Text Strategy

This document defines how room UI text, autonomous sound events, and AI replies relate to each other.

## Goal

Keep atmosphere soft without letting the character invent scene facts that the user can notice are false.

The guiding rule is:

`atmosphere text can be loose; event text must match events; AI actions can express temperament but cannot fake evidence`

There is a second guardrail for automatic text:

`stay beside the user; do not define the user's state for them`

## Four Layers

### 1. Ambient Line

Examples:

- `冰柜在里面低低响着。`
- `雨还在慢慢落。`

Source:

- Picked from each scene's `ambience.lines`

Meaning:

- This is mood text.
- It describes the general feel of the place.
- It is not a real-time event report.

Rules:

- Never treat `ambientLine` as proof that a sound just happened.
- It should stay broad, stable, and low-pressure.

### 2. Event Line

Examples:

- `自动门轻轻响了一下。`
- `书页翻过去一页。`
- `他又开了一罐。`

Source:

- Triggered by a real autonomous event in `ambientEventFiles`

Meaning:

- This is the UI layer that explains a sparse scene event.
- It is tied to the same event object that plays the sound.

Rules:

- Event text does not enter chat history.
- Not every event should show text.
- Background details such as hum, rain, wind, distant cars should usually stay silent.

### 3. Scene State

Examples:

- `recentAudibleEvents`
- `catPosition`

Source:

- Built on the frontend and sent to `/api/chat` as hidden state

Meaning:

- This is the short-term factual memory of the room.
- It exists so the AI can answer questions like `刚才什么声音` or `猫在哪`.

Rules:

- Scene state is not shown as chat.
- Scene state is allowed to expire.
- Scene state should only hold short-lived, verifiable room facts.

### 4. AI Reply

Examples:

- `它懒得动，我也懒得动。`
- `书页。 我刚才翻过去一页。`

Meaning:

- This is the character's actual spoken reply.

Rules:

- The body of the reply should answer the user's meaning first.
- It may use room details to land softly.
- It should only mention recent external events when scene state supports them, or when the user is directly asking about them.
- It should avoid implying that the user is anxious, forcing themselves, explaining badly, or needs to be calmed down unless the user clearly said so.

## Automatic Comfort Language

Automatic content includes:

- idle lines
- fallback replies
- intro lines
- leave lines

These lines should not quietly steer the user.

Avoid patterns like:

- `不急`
- `慢慢来`
- `别硬撑`
- `别急着`
- `不用解释`
- `先歇着`

when they imply a user condition the user did not say.

Prefer lines like:

- `我在这里。`
- `就这样坐一会儿。`
- `说一点，停一点，都行。`
- `这样待着也可以。`

## Parenthetical Actions

Examples:

- Good: `（把书合上）`
- Good: `（靠着栏杆停了一会儿）`
- Good: `（喝了口咖啡）`

- Bad: `（抬眼看路灯下的猫）`
- Bad: `（听见自动门响了一下）`
- Bad: `（远处电车刚过去）`

Meaning:

- Parenthetical actions are for posture, tempo, and character presence.
- They are not for declaring factual scene events.

Rules:

- Parenthetical actions may describe:
  - body posture
  - gaze direction in a generic way
  - touching fixed props already owned by the character
- Parenthetical actions may not describe:
  - exact cat location
  - exact external sound timing
  - new environment facts the UI cannot verify

## What Counts As a Verifiable Scene Fact

These should come from `sceneState`, not from free improvisation:

- the cat just meowed
- the doorbell just rang
- a tram just passed
- the radiator just clicked
- the cat is in a specific place

These are usually safe as free character flavor:

- closing a book
- pressing a page flat
- taking a sip of coffee
- leaning on the wall
- touching a lighter without claiming it just sounded

## Implementation Policy

### Frontend

- `ambientLine` is random mood text
- `eventLine` is optional, event-driven caption text
- `recentAudibleEvents` stores short-lived audible facts
- `catPosition` is stored as local scene state with a TTL

### Backend

- The prompt tells the model that bracket actions are only for self posture and fixed props.
- Recent scene facts are passed in `sceneState`.
- `cleanRoleReply()` sanitizes:
  - bracket actions that claim external facts
  - explicit event claims not supported by `recentAudibleEvents`

## Practical Effect

After this policy:

- `ambientLine` may still be poetic and loose
- `eventLine` should match a real sound event
- AI can still say `（把书合上）`
- AI should stop inventing `路灯下的猫刚叫了一声` unless scene state supports it
