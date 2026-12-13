# Messaging

## Messages

- MSG-1: The room MUST have one global channel. Every participant MUST receive every global message sent while they are connected.
- MSG-2: A participant MUST be able to send a direct message to another session, addressed by its public identifier ([roles.md](roles.md#sessions)), as long as that session has not expired. Only the sender and the recipient MUST be able to read it; admins MUST NOT.
- MSG-3: A message is plain text of 1 to `MESSAGE_MAX` Unicode code points. Clients MUST render it as text, never as markup.
- MSG-4: The room authority MUST give each message an identifier, its sender's public identifier, display name and role at sending time, and the time it accepted it ([control.md](control.md#time)).
- MSG-5: The room authority MUST give global messages one total order, and every client MUST show them in that order.
- MSG-6: Clients MUST show an admin sender's role on every message, in a way no display name can imitate.

## Limits

- MSG-7: The room authority MUST refuse, and tell the sender, messages beyond `MESSAGE_RATE` per session, beyond `MESSAGE_RATE` per `JOIN_PREFIX` network prefix summed over its sessions, and global messages beyond `ROOM_MESSAGE_RATE` for the whole room.
- MSG-8: A participant MUST be able to mute another session for themselves: its global and direct messages are no longer shown to them. Mutes last for the muting session's life.
- MSG-9: A participant MUST be able to refuse direct messages altogether.

## History

- MSG-10: On joining, and when a reconnecting client receives a fresh snapshot ([control.md](control.md#events)), a participant MUST receive the last `HISTORY_ON_JOIN` global messages, and the direct messages of their own session that the room authority still holds.
- MSG-11: Global messages MUST be stored durably ([control.md](control.md#persistence)): they belong to recordings ([recording.md](recording.md#chat-replay)). A global message sent outside any broadcast MUST be deleted after `MESSAGE_RETENTION`.
- MSG-12: Direct messages MUST NOT be stored durably. They MAY be lost when the room authority restarts, and MUST be deleted once both sessions have expired.

## Moderation

- MSG-13: An admin MUST be able to delete a global message, and every global message of a session in one action. A deleted message MUST disappear from every client and from the program within `CONTROL_LATENCY`, and from the chat replay of every recording, finished ones included.
- MSG-14: An admin MUST be able to keep a global message off the program without deleting it ([program.md](program.md#overlays)).
- MSG-15: Text already drawn on the program stays in the media delivered and recorded until then: deletion cannot reach it. The program's hold before showing a message ([program.md](program.md#overlays)) is what gives admins time to act.
