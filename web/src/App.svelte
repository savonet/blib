<script lang="ts">
  import Hls from 'hls.js';
  import { publish } from './lib/whip';

  const PROGRAM = '/hls/program.m3u8';
  const WHIP = '/test/whip';

  let health = $state<{ feed: boolean } | null>(null);
  let stopPublishing = $state<(() => Promise<void>) | null>(null);
  let busy = $state(false);
  let error = $state('');
  let preview = $state<HTMLVideoElement>();
  let program = $state<HTMLVideoElement>();

  $effect(() => {
    const poll = async () => {
      try {
        const response = await fetch('/api/health');
        health = response.ok ? await response.json() : null;
      } catch {
        health = null;
      }
    };
    poll();
    const timer = setInterval(poll, 2000);
    return () => clearInterval(timer);
  });

  $effect(() => {
    if (!program) return;
    if (!Hls.isSupported()) {
      program.src = PROGRAM;
      return;
    }
    const hls = new Hls({ liveSyncDurationCount: 2 });
    let retry: ReturnType<typeof setTimeout>;
    // The playlist only exists once the producer has written its first segments.
    hls.on(Hls.Events.ERROR, (_, data) => {
      if (data.fatal) retry = setTimeout(() => hls.loadSource(PROGRAM), 2000);
    });
    hls.loadSource(PROGRAM);
    hls.attachMedia(program);
    return () => {
      clearTimeout(retry);
      hls.destroy();
    };
  });

  async function togglePublishing() {
    error = '';
    busy = true;
    try {
      if (stopPublishing) {
        await stopPublishing();
        stopPublishing = null;
      } else {
        stopPublishing = await startPublishing();
      }
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    } finally {
      busy = false;
    }
  }

  async function startPublishing() {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    const release = () => {
      stream.getTracks().forEach((track) => track.stop());
      if (preview) preview.srcObject = null;
    };
    try {
      if (preview) preview.srcObject = stream;
      const stop = await publish(WHIP, stream);
      return async () => {
        await stop();
        release();
      };
    } catch (e) {
      release();
      throw e;
    }
  }
</script>

<main class="mx-auto max-w-6xl space-y-6 p-4 sm:p-8">
  <header class="flex flex-wrap items-center justify-between gap-4">
    <h1 class="text-2xl font-semibold tracking-tight">Big Liq Box <span class="text-slate-400">test page</span></h1>
    <div class="flex gap-2 text-sm">
      <span class="rounded-full px-3 py-1 {health ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}">
        Producer {health ? 'up' : 'unreachable'}
      </span>
      <span class="rounded-full px-3 py-1 {health?.feed ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700 text-slate-300'}">
        Feed {health?.feed ? 'on air' : 'test pattern'}
      </span>
    </div>
  </header>

  <div class="grid gap-6 md:grid-cols-2">
    <section class="space-y-3">
      <h2 class="text-sm font-medium uppercase tracking-wide text-slate-400">Your camera</h2>
      <!-- svelte-ignore a11y_media_has_caption -->
      <video bind:this={preview} autoplay muted playsinline class="aspect-video w-full rounded-lg bg-black"></video>
      <button
        onclick={togglePublishing}
        disabled={busy}
        class="rounded-lg bg-indigo-500 px-4 py-2 font-medium hover:bg-indigo-400 disabled:opacity-50"
      >
        {stopPublishing ? 'Stop publishing' : 'Publish camera'}
      </button>
      {#if error}<p class="text-sm text-rose-300">{error}</p>{/if}
    </section>

    <section class="space-y-3">
      <h2 class="text-sm font-medium uppercase tracking-wide text-slate-400">Program (HLS)</h2>
      <!-- svelte-ignore a11y_media_has_caption -->
      <video bind:this={program} autoplay muted playsinline controls class="aspect-video w-full rounded-lg bg-black"></video>
      <p class="text-sm text-slate-400">What the audience sees: your camera once it reaches the producer, a test pattern otherwise.</p>
    </section>
  </div>
</main>
