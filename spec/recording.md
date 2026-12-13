# Recording and playback

## Recordings

- REC-1: Each broadcast MUST be recorded from its start to its end (BC-6), in every rendition of the ladder, as the same media delivered live (DLV-7).
- REC-2: A recording MUST be playable as HLS video on demand, with the same ladder, within `VOD_READY` of its broadcast ending. During the broadcast, players MAY seek back into it.
- REC-3: A producer restart during a broadcast (CON-4) MUST leave one recording with a discontinuity, not two recordings.
- REC-4: A recording SHOULD be downloadable as one file, made from its highest rendition without re-encoding.

## Chat replay

- RPL-1: Playback MUST show the broadcast's global messages, each appearing when playback reaches the time it was sent, aligned through the program date-time (DLV-6) within `CLOCK_SKEW`.
- RPL-2: Deleted messages MUST NOT appear (MSG-13). Direct messages MUST NOT appear.
- RPL-3: At a playback time where the rendition being played showed the chat overlay (OVL-1, OVL-5), the side chat MUST be hidden by default.

## Management

- RMG-1: Admins MUST be able to list recordings, rename them, and choose whether each one is listed to participants. A new recording is listed by default.
- RMG-2: Deleting a recording MUST delete its media, and the global messages sent during its broadcast.
- RMG-3: Recording addresses MUST contain an unguessable component. Unlisting or deleting a recording MUST change or remove its address, and deleting it MUST purge it from the CDN. Copies already fetched cannot be recalled ([security.md](security.md#public-media)).
