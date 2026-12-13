// Publishes a stream to a WHIP endpoint, sending all ICE candidates in the offer.
// Resolves to a function that ends the session.
export async function publish(url: string, stream: MediaStream): Promise<() => Promise<void>> {
  const pc = new RTCPeerConnection();
  for (const track of stream.getTracks()) pc.addTransceiver(track, { direction: 'sendonly' });
  await pc.setLocalDescription(await pc.createOffer());
  await iceGathered(pc);

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/sdp' },
    body: pc.localDescription!.sdp,
  });
  if (!response.ok) {
    pc.close();
    throw new Error(`WHIP ${response.status}: ${await response.text()}`);
  }
  await pc.setRemoteDescription({ type: 'answer', sdp: await response.text() });

  const session = new URL(response.headers.get('Location') ?? url, new URL(url, location.href));
  return async () => {
    pc.close();
    await fetch(session, { method: 'DELETE' }).catch(() => {});
  };
}

function iceGathered(pc: RTCPeerConnection): Promise<void> {
  return new Promise((resolve) => {
    const check = () => pc.iceGatheringState === 'complete' && resolve();
    pc.addEventListener('icegatheringstatechange', check);
    check();
  });
}
