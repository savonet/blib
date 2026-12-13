# Big Liq Box (BLiB): specification

BLiB hosts a live online event in a single room. A changing group of presenters talk to each other in real time. Admins compose what they send into a produced program, and the audience watches that program at scale. Everyone in the room shares one chat, and each broadcast is recorded and can be replayed with its chat.

The program is produced by [Liquidsoap](https://www.liquidsoap.info). This specification states what BLiB must do as its users, its operators and the services around it observe it. It does not prescribe how the program script, the web client or the media gateway are written.

Status: draft. Parts of the system are still to be discovered while wiring it end to end. [Open questions](#open-questions) lists what is deliberately left undecided.

## Conformance

The key words MUST, MUST NOT, SHOULD, SHOULD NOT and MAY are to be read as described in RFC 2119.

Each requirement has an identifier (`ROLE-3`). Tunable values are named parameters, written `LIKE_THIS`, defined once in [Parameters](#parameters) with a recommended value. A deployment MAY change a parameter; the rules stay the same.

## Terms

- **Room**: the single space of the event. Everyone connected is in it.
- **Participant**: someone connected to the room under a display name, through a session.
- **Session**: the record of one participant in the room: display name, role, and a **public identifier** others know it by. A participant holds a **session credential**, a secret that proves which session is theirs.
- **Operator**: whoever runs the deployment, acting outside the room (configuration, secrets).
- **Role**: what a participant may do: **viewer**, **presenter** or **admin** ([roles.md](roles.md)).
- **Room authority**: the one component that owns room state and decides every change to it ([control.md](control.md)).
- **Feed**: one media signal a participant sends: **camera** (video), **microphone** (audio), or **screen** (video, with optional audio).
- **Backstage**: every feed currently published, as presenters and admins see and hear it in real time.
- **Broadcast**: a period, started and ended by an admin, during which the program is delivered to the audience and recorded ([program.md](program.md#broadcast)).
- **Program**: the produced audio and video, composed from a selection of feeds.
- **On air**: a feed is on air when the program uses it.
- **Layout**: a named arrangement of **slots**. A slot is a region of the program picture that shows at most one video feed.
- **Overlay**: text drawn on the program by the system: lower thirds, chat, notifications.
- **Rendition**: one encoding of the program at a given resolution and bitrate, as delivered to players.
- **Recording**: the stored renditions and chat of one broadcast.
- **Media gateway**: the component that receives feeds over WebRTC, relays them backstage and hands them to the producer.
- **Producer**: the component that composes and encodes the program. In BLiB, a Liquidsoap script.
- **Origin**: the server that holds the delivered media and that the CDN fetches from.

## Documents

| Document | Owns |
| --- | --- |
| [roles.md](roles.md) | Roles, joining, display names, sessions, secrets rotation, removal |
| [messaging.md](messaging.md) | Global chat and direct messages |
| [media.md](media.md) | Feeds, backstage, media access control, NAT traversal |
| [program.md](program.md) | Broadcasts, layouts, slots, audio mix, overlays, continuity |
| [delivery.md](delivery.md) | Renditions, live HLS, the CDN, latency |
| [recording.md](recording.md) | Recordings, playback, chat replay |
| [control.md](control.md) | Room state, its single authority, events, persistence, time |
| [security.md](security.md) | Trust boundaries, secrets, internal channels, public media, abuse limits |

Each rule lives in one document; the others link to it.

## Parameters

| Parameter | Recommended | What it protects or sets |
| --- | --- | --- |
| `NAME_MAX` | 32 grapheme clusters | Layout of names in clients and overlays |
| `MESSAGE_MAX` | 2000 code points | Event size and chat layout |
| `MAX_PARTICIPANTS` | 2000 | Memory and event fan-out of the room authority |
| `MAX_PUBLISHERS` | 16 | Media gateway bandwidth: backstage fans every feed out to every presenter and admin |
| `SESSION_GRACE` | 5 min | How long a disconnected session keeps its name and role |
| `JOIN_IDLE` | 30 s | Sessions created and never used, against flooding |
| `JOIN_RATE` | 10 per minute | Name squatting and session flooding, per address and per prefix |
| `JOIN_PREFIX` | /24 for IPv4, /56 for IPv6 | The unit one party is assumed to control |
| `MESSAGE_RATE` | 5 per 10 s | The room from one sender's flood, per session and per prefix |
| `ROOM_MESSAGE_RATE` | 20 per second | Clients and the overlay from a room-wide flood |
| `HISTORY_ON_JOIN` | 200 messages | Size of the initial snapshot |
| `MESSAGE_RETENTION` | 30 days | Storage, and participants' privacy for chat outside broadcasts |
| `FEED_MAX_VIDEO` | 1920×1080, 30 fps | Decoding capacity of the producer |
| `LIPSYNC_LEAD`, `LIPSYNC_LAG` | 40 ms, 60 ms | Perceived lip sync (audio ahead of video is noticed sooner) |
| `BACKSTAGE_LATENCY` | 400 ms | Conversation between presenters |
| `CONTROL_LATENCY` | 1 s | Responsiveness of the room to admin and participant actions |
| `ROLE_REVOKE_TIME` | 2 s | How long a session that lost its role can still be seen, heard, or receive backstage |
| `OVERLAY_HOLD` | 5 s | Time for admins to stop a message before it is drawn on the program |
| `PRODUCER_LATENCY` | 250 ms (SHOULD 150 ms) | The producer's share of glass-to-glass latency |
| `GLASS_TO_GLASS` | 3 s (SHOULD 2 s) | Audience latency behind the presenters |
| `PART_DURATION` | 200 ms | Low-latency HLS granularity, and playlist cache lifetime |
| `SEGMENT_DURATION` | 2 s | HLS segment length |
| `KEYFRAME_INTERVAL` | 1 s | Rendition switching and join time |
| `MEASURE_WINDOW` | 10 min | Window over which latency percentiles are measured |
| `TRANSITION` | 0.5 s | Duration of animated layout changes |
| `PROGRAM_SIZE` | 1280×720, 25 fps | The produced picture |
| `PEAK_MAX` | −1 dBTP | Clipping in lossy encoding |
| `OVERLAY_MIN_HEIGHT` | 720 lines | Legibility of chat and notification overlays |
| `PRODUCER_RESUME` | 10 s | Program outage after a producer restart |
| `BROADCAST_MAX` | 12 h | Storage, when a broadcast is left running |
| `VOD_READY` | 60 s | Delay before a finished broadcast can be replayed |
| `CLOCK_SKEW` | 100 ms | Alignment of chat replay with recorded video |
| `EVENT_RESUME_WINDOW` | 60 s | How far back a reconnecting client can resume events |

## Open questions

1. Whether viewers may ask to present (a raised hand), or only admins decide who presents.
2. The presenter's experience: what a presenter sees of the program while speaking, and how they accept the role before the browser asks for devices.
3. Audience size to plan for, which sets `MAX_PARTICIPANTS` and the CDN tier.
4. Whether admins need a low-latency view of the program, below `GLASS_TO_GLASS`, to direct it.
