# Control

## Room state

Room state is: sessions, their roles and the network prefix each joined from; global messages; direct messages; mutes; feeds and whether each is admitted; program state (layout, slot assignments, audio feeds on air and their levels, overlay switches, messages kept off the program); the broadcast in progress and its recording; the recordings list; the admin log.

- CTL-1: One room authority MUST own room state and decide every change to it. Every other component, the media gateway and the producer included, MUST take room state from it and MUST NOT keep its own copy as a source of truth. The media gateway reports which feeds are published; the room authority decides whether each is admitted (MAC-3).
- CTL-2: The web client MUST hold no room state beyond what the room authority sent it, and its session credential.
- CTL-3: The room authority MUST apply changes one at a time, in the order it accepts them. An admin change is an operation on part of the state (assign this slot, set this level), never a replacement of the whole program state, so two admins acting at once both see their changes applied in order. A change that is no longer valid when its turn comes (PRG-3, BC-2) MUST be refused.
- CTL-4: Every admin action MUST be logged durably with its time, the admin's public identifier and display name, and its effect. Only admins and the operator MAY read the admin log.
- CTL-5: While the room authority is unreachable, the media gateway MUST refuse new publishes and reads and keep those already open, and the producer MUST keep the last program state it received. When the room authority is back, both MUST reconcile with it within `CONTROL_LATENCY`, ROLE-5 included.

## Events

- EVT-1: The room authority MUST push every state change to the clients concerned within `CONTROL_LATENCY`, without the client polling.
- EVT-2: On connecting, a client MUST receive a snapshot of the state it is allowed to see, then every change after it, in order. Each change MUST carry a sequence number.
- EVT-3: Sequence numbers MUST never repeat, across restarts included. A client reconnecting within `EVENT_RESUME_WINDOW` MUST be able to resume from the last sequence number it received and get every change it missed. If any of them can no longer be replayed, the client MUST receive a fresh snapshot instead.
- EVT-4: A client MUST receive only what its role may see: no other participant's direct messages or mutes, no other session's credential, no feed addresses for a viewer, no admin secret, no admin log for a non-admin.

## Persistence

- PER-1: The room authority MUST store durably: sessions (SES-5), global messages (MSG-11), program state, the broadcast in progress, recordings and the admin log. A restart MUST resume from them.
- PER-2: Each accepted change to state listed in PER-1 MUST be stored before it is acknowledged to its sender or pushed to other clients.
- PER-3: Published feeds, direct messages and mutes are not stored durably. After a restart, the room authority MUST learn again which feeds are published (CTL-1).

## Time

- TIM-1: Message times, the program date-time (DLV-6) and the admin log MUST come from clocks that agree within `CLOCK_SKEW`.
