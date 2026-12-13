# Program

Times in this document are measured at the producer's output, before delivery adds its own latency ([delivery.md](delivery.md#latency)).

## Broadcast

- BC-1: A broadcast MUST start and end by an explicit admin action, or end when [BC-5](#broadcast) applies. Feeds and participants coming and going MUST NOT start or end it.
- BC-2: Starting while a broadcast is in progress, or ending while none is, MUST be refused.
- BC-3: Outside a broadcast, the audience MUST see a holding state stating that the event is not live, and no program media is delivered or recorded.
- BC-4: The program MUST be composed and visible to admins before a broadcast starts, so an admin can set it up. Outside a broadcast, program media MUST NOT be reachable through the CDN or by any session that is not an admin's.
- BC-5: A broadcast MUST end after `BROADCAST_MAX`, or when storage for its recording runs out, with the reason in the admin log ([control.md](control.md#room-state)).
- BC-6: Each broadcast MUST produce exactly one recording ([recording.md](recording.md)).

## Composition

- PRG-1: A feed MUST NOT go on air because it is published. Only an admin puts it on air.
- PRG-2: An admin MUST be able to:
  - choose the layout;
  - assign a video feed to a slot, or clear a slot;
  - put an audio feed (microphone, screen audio) on or off air, and set its level.
- PRG-3: Assigning a feed of a session that is not a presenter or admin MUST be refused.
- PRG-4: Slots are named. Changing layout MUST keep the assignments of slots that exist in both layouts, and clear the others.
- PRG-5: A change MUST be visible in the program within `CONTROL_LATENCY` of the room authority accepting it. Layout changes SHOULD be animated over `TRANSITION`.
- PRG-6: The system MUST provide at least these layouts:
  - one slot, full frame;
  - two slots side by side;
  - one full-frame slot with an inset;
  - a large slot for a screen next to a column of camera slots.
- PRG-7: Each camera on air SHOULD carry a lower third with its session's display name.
- PRG-8: The program MAY carry a logo set by the operator.
- PRG-9: The program picture is `PROGRAM_SIZE`.

## Audio

- AUD-1: Program audio MUST be the mix of the audio feeds on air, each at its level. Nothing else is mixed in.
- AUD-2: Program audio MUST NOT exceed `PEAK_MAX` true peak.

## Continuity

- CON-1: Once a broadcast starts, the program MUST be produced without interruption until it ends, whatever happens to feeds and participants.
- CON-2: Assignments and on-air state belong to a feed's identity (FEED-2). A slot whose feed is missing MUST show a placeholder naming the session. When the same feed is published again, it MUST return to its slot, and an audio feed to the air, without admin action.
- CON-3: When a session loses the presenter or admin role, or ends, its slot assignments and the on-air state of its audio feeds MUST be cleared (ROLE-5). Its slots show the placeholder until an admin assigns them. Regaining the role restores neither.
- CON-4: A restart of the producer during a broadcast MUST be visible to players as a discontinuity, not as corrupt media. The producer SHOULD resume within `PRODUCER_RESUME`, with the room's program state.

## Overlays

- OVL-1: The program MUST be able to show the global chat: the most recent messages, each with its sender's display name. Admins MUST be able to turn it on and off.
- OVL-2: A global message MUST NOT appear on the program before `OVERLAY_HOLD` has passed since the room authority accepted it. A message deleted (MSG-13) or kept off the program (MSG-14) within that time never appears; one deleted or kept off later leaves the program within `CONTROL_LATENCY`.
- OVL-3: Direct messages MUST NEVER appear on the program.
- OVL-4: The program MUST be able to show notifications: a participant joining or leaving, a presenter going on or off air. Admins MUST be able to turn them on and off. Notifications naming a viewer follow the same hold as messages (OVL-2), and an admin MUST be able to keep one off the program.
- OVL-5: Chat and notification overlays MUST appear only on renditions at least `OVERLAY_MIN_HEIGHT` lines high. Smaller renditions carry the same composition without them.
- OVL-6: Overlays MUST NOT cover a lower third, and SHOULD NOT cover a slot showing a screen.
- OVL-7: Overlay text MUST be drawn as plain text, any Unicode, truncated to fit, never interpreted.
