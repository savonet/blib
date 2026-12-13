# Roles and identity

## Roles

| Capability | Viewer | Presenter | Admin |
| --- | --- | --- | --- |
| Watch the program and recordings | yes | yes | yes |
| Global chat and direct messages | yes | yes | yes |
| See and hear backstage | no | yes | yes |
| Publish feeds | no | yes | yes |
| Make a viewer a presenter, or a presenter a viewer | no | no | yes |
| Direct the program and start or end a broadcast | no | no | yes |
| Moderate chat and names, remove participants | no | no | yes |
| Manage recordings | no | no | yes |

- ROLE-1: A session MUST have exactly one role at a time.
- ROLE-2: The admin role MUST come only from the admin secret ([§ Joining](#joining)). It MUST NOT be granted or removed from inside the room.
- ROLE-3: An admin MUST be able to change any participant between viewer and presenter at any time.
- ROLE-4: A role change MUST reach the participant's client within `CONTROL_LATENCY`, without reloading or rejoining.
- ROLE-5: When a session loses the presenter or admin role, or ends, the system MUST, within `ROLE_REVOKE_TIME` and without depending on that session's client:
  - stop accepting its feeds;
  - stop delivering its feeds backstage and take them off the program ([program.md](program.md#continuity));
  - stop delivering any feed to it;
  - revoke its relay credentials ([media.md](media.md#nat-traversal)).
- ROLE-6: The number of presenters MUST NOT be limited by the role model. The number of sessions publishing at once MAY be limited to `MAX_PUBLISHERS`; a publish beyond it MUST be refused with a reason the client can show.

## Joining

- ID-1: There MUST be no user accounts. A participant joins through:
  - the **room link**, which joins as a viewer; or
  - the room link together with the **admin secret**, which joins as an admin.
- ID-2: Joining MUST require a display name. The room authority MUST normalise it (Unicode NFKC, surrounding white space trimmed) and MUST refuse a name that contains control or format characters (Unicode categories Cc and Cf), is empty, or is longer than `NAME_MAX` grapheme clusters.
- ID-3: A display name MUST be unique among all sessions that have not expired, connected or not. Two names are the same when their Unicode confusable skeletons (UTS #39), compared case-insensitively, are equal.
- ID-4: The join page MUST tell the participant, before they join, that their display name and global messages are recorded and may be replayed publicly ([recording.md](recording.md)).
- ID-5: Joining as a viewer MUST be refused once `MAX_PARTICIPANTS` sessions exist, with a reason the client can show. Joining with the admin secret MUST NOT be refused for capacity.
- ID-6: An admin MUST be able to replace a participant's display name. The new name follows ID-2 and ID-3.

## Sessions

- SES-1: A successful join MUST create a session and return its credential to the joining client only. The credential MUST be unguessable and MUST NOT encode the display name or role.
- SES-2: A session MUST have a public identifier, distinct from its credential, from which the credential cannot be derived. Everything other participants learn about a session (messages, feeds, events) MUST use the public identifier. The credential MUST NOT be sent to any client other than its holder, nor appear in any event, message, recording, overlay or log.
- SES-3: A participant is **connected** while they hold an open event connection to the room authority ([control.md](control.md#events)). A session MUST stay valid while it is connected, and for `SESSION_GRACE` after it disconnects. Reconnecting with the credential within that time MUST restore the same display name and role. After it, the session expires and its name is free.
- SES-4: A session that never connects after joining MUST expire after `JOIN_IDLE`.
- SES-5: Sessions MUST survive a restart of the room authority ([control.md](control.md#persistence)). The time the room authority was down does not count towards `SESSION_GRACE`.
- SES-6: A session MUST have at most one event connection. A new connection with the same credential MUST close the previous one and tell it why.
- SES-7: A participant MUST be able to leave, which ends their session within `CONTROL_LATENCY`.

## Secrets

- SCR-1: Only the operator, outside the room, MUST be able to rotate the admin secret. Rotating it MUST make every admin session a viewer, with ROLE-5 applied.
- SCR-2: The admin secret MUST carry at least 128 bits of entropy.
- SCR-3: An admin MUST be able to rotate the room link without a restart, and receive the new one. Rotating it MUST end every session that is not an admin's, with ROLE-5 applied.

## Removal

- REM-1: An admin MUST be able to remove a participant. Removal ends their session, with ROLE-5 applied, and closes their event connection, within `CONTROL_LATENCY`.
- REM-2: An admin MUST be able to remove, in one action, every session created from a given network prefix of `JOIN_PREFIX` size.
- REM-3: Without accounts, removal cannot stop someone from joining again under another name. Rotating the room link (SCR-3) is the remedy for persistent abuse. Neither removal nor rotation revokes access to the live stream or recordings ([security.md](security.md#public-media)).
- REM-4: An admin cannot remove another admin (ROLE-2). Rotating the admin secret (SCR-1) is the remedy.
