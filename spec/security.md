# Security

## Trust boundaries

| Boundary | Rule |
| --- | --- |
| Browser to room authority | Every request carries a session credential, checked on every request (SEC-3) |
| Browser to media gateway | Publish and read are decided by the room authority (MAC-3) |
| Media gateway, producer and room authority between themselves | SEC-5 |
| Producer to origin | Only the producer writes media (SEC-6) |
| CDN to origin | The origin serves the CDN only (CDN-1) |

## Secrets and credentials

- SEC-1: The admin secret and session credentials MUST NOT appear in any URL.
- SEC-2: Checking a credential or the admin secret MUST NOT reveal, through timing, how much of a guess matched. Neither MUST appear in logs.
- SEC-3: A session credential MUST NOT be sent automatically by the browser (no ambient credentials), so no request can be forged from another site. It MAY travel in a request header, or in the first message of a push channel.
- SEC-4: The room link MAY be public. Knowing it grants only the viewer role.

## Internal channels

- SEC-5: The media gateway, the producer and the room authority MUST authenticate each other, on channels not reachable from the public network.
- SEC-6: Only the producer MUST be able to write media to the origin.

## Public media

- SEC-7: Live HLS and listed recordings are readable by anyone holding their address. Removal (REM-1), room link rotation (SCR-3) and unlisting (RMG-3) MUST NOT be presented to admins as revoking them.

## Transport

- SEC-8: Every participant-facing endpoint MUST use HTTPS, and media MUST be encrypted: DTLS-SRTP for WebRTC, HTTPS for HLS.

## Abuse limits

- SEC-9: The room authority MUST apply `JOIN_RATE` per network address and per `JOIN_PREFIX` network prefix, counting failed admin-secret attempts as joins. It MUST apply `MESSAGE_RATE`, `ROOM_MESSAGE_RATE` and `MAX_PARTICIPANTS`, and SHOULD limit request rate per session on every other endpoint.
- SEC-10: Everything a participant writes that others see (display names, messages) MUST be treated as untrusted text everywhere it is shown: clients, overlays, recordings, logs.
