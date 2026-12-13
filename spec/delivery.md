# Delivery

## Renditions

- DLV-1: The audience MUST receive the program over HLS, with several renditions in one multivariant playlist, so players adapt to their bandwidth. Recommended ladder, for a `PROGRAM_SIZE` of 720p:

  | Rendition | Video | Total bitrate |
  | --- | --- | --- |
  | high | `PROGRAM_SIZE` | 2.5 Mbit/s |
  | medium | 854×480 | 1.2 Mbit/s |
  | low | 640×360 | 0.6 Mbit/s |
  | audio | none | 96 kbit/s |

- DLV-2: The ladder MUST be configurable without changing code.
- DLV-3: Every rendition MUST be cut from the same composition at the same instants: keyframes every `KEYFRAME_INTERVAL`, and segment and part boundaries at the same program times in every rendition, so a player switches without a gap or a jump.
- DLV-4: Every rendition MUST carry the same audio.
- DLV-5: Video MUST be H.264 and audio AAC, which every current player decodes. Other codecs MAY be offered in addition.
- DLV-6: Media playlists MUST carry `EXT-X-PROGRAM-DATE-TIME`. The date-time of a part is the room authority's time ([control.md](control.md#time)) when its first frame was composed.
- DLV-7: The recorded segments of a rendition MUST be byte-identical to the live ones ([recording.md](recording.md)).

## Latency

- LAT-1: Live HLS MUST be low-latency HLS: parts of `PART_DURATION` within segments of `SEGMENT_DURATION`, preload hints and blocking playlist reload.
- LAT-2: Glass-to-glass latency, from a presenter's capture to the audience's display, MUST stay under `GLASS_TO_GLASS`, measured with a reference player in low-latency mode on a network with under 50 ms round trip and no loss.
- LAT-3: The producer's share, from the media gateway receiving a frame to that frame being encoded and written into a part at the origin, MUST stay under `PRODUCER_LATENCY`. The part becomes available to players when it is complete, at most `PART_DURATION` later.
- LAT-4: Each latency bound in this specification holds for the 99th percentile over `MEASURE_WINDOW`.

Latency budget (informative):

| Stage | Budget |
| --- | --- |
| Capture, encode, WebRTC to the media gateway | 0.15–0.3 s |
| Producer: decode, compose, encode, write | 0.1–0.25 s |
| Waiting for the part to complete | up to `PART_DURATION` |
| CDN delivery and player buffer | 0.8–1.2 s |
| Total | 1.3–2 s |

## CDN

- CDN-1: The audience MUST receive the web client, live HLS and recordings through a CDN. The origin MUST serve the CDN only, so audience size adds no load to the origin, the media gateway or the room authority's media path.
- CDN-2: The origin MUST mark segments and parts as immutable and cacheable for a long time, and live playlists cacheable for at most one `PART_DURATION`.
- CDN-3: The CDN MUST support low-latency HLS: blocking playlist reload, with the `_HLS_msn` and `_HLS_part` query parameters passed to the origin and part of the cache key, and preload hints. A CDN without it breaks LAT-2.
- CDN-4: Responses carrying room state or messages MUST NOT be cached by the CDN.
