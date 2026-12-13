# Media

## Feeds

- FEED-1: A presenter or admin MUST be able to publish a camera, a microphone and a screen, in any combination, and to start and stop each one independently.
- FEED-2: A feed is identified by its session's public identifier and its kind (camera, microphone, screen). A session has at most one feed of each kind. Stopping and starting a feed again keeps its identity.
- FEED-3: Each feed MUST be usable on its own. A missing, failing or stopped feed MUST NOT prevent the session's other feeds, or anyone else's, from being used backstage or on air.
- FEED-4: Feeds MUST be sent over WebRTC from a current desktop browser without plug-ins. The system MUST accept the video codecs those browsers send by default, at least AV1, VP8, VP9 and H.264, and Opus audio.
- FEED-5: A session's camera and microphone MUST stay in sync wherever they are used: on air, audio MUST be no more than `LIPSYNC_LEAD` ahead of, nor `LIPSYNC_LAG` behind, its video.
- FEED-6: The system MAY scale down a video feed larger than `FEED_MAX_VIDEO`. It MUST NOT refuse a feed for its size.

## Backstage

- BST-1: Presenters and admins MUST see the video and hear the audio of every published feed of the other presenters and admins.
- BST-2: One-way latency between two presenters, from capture to playback, SHOULD stay under `BACKSTAGE_LATENCY` on a network with under 50 ms round trip and no loss.
- BST-3: Backstage MUST NOT pass through the producer: presenters converse whatever the program is doing.
- BST-4: Backstage media MUST be relayed by the media gateway. No participant's network address is disclosed to another participant.
- BST-5: A client MUST NOT play program audio to a participant while that participant's microphone is published, unless they turn it on themselves. Their own voice would come back delayed.

## Media access control

- MAC-1: The media gateway MUST accept a publish only from a presenter or admin session, and only of that session's own feeds.
- MAC-2: The media gateway MUST deliver feeds only to presenter and admin sessions, and to the producer. Viewers MUST NOT be able to read a feed: what is not on air stays backstage.
- MAC-3: The room authority decides MAC-1 and MAC-2. Its decisions apply to connections already open, within `ROLE_REVOKE_TIME` ([roles.md](roles.md#roles)), not only to new ones.

## NAT traversal

- NAT-1: Presenters and admins behind NAT, or behind a firewall that blocks UDP, MUST be able to publish and receive backstage. The system MUST provide a TURN relay reachable over TLS on port 443.
- NAT-2: TURN credentials MUST be issued only to presenter and admin sessions, MUST expire, and MUST be revoked with the role (ROLE-5). The relay MUST NOT relay to any address other than the system's media gateway.
