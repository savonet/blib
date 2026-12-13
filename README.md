# Big Liq Box (BLiB)

Live events produced with [Liquidsoap](https://github.com/savonet/liquidsoap): presenters publish over WebRTC, admins direct the program, the audience watches low-latency HLS. The specification is in [`spec/`](spec/README.md).

## Run it locally

Needs Docker.

```sh
docker compose up --build
```

Open http://localhost:8080, publish your camera, and watch it come back in the program a few seconds later. With no camera published, the program shows a test pattern.

| Service | What it is | Role |
| --- | --- | --- |
| `gateway` | MediaMTX | Receives WebRTC from browsers (WHIP), hands feeds to the producer over RTSP |
| `producer` | Liquidsoap | Composes the program and writes it as HLS; serves the API under `/api` |
| `web` | Caddy + the static web app | Serves the app and HLS, proxies `/api` and WHIP |

`BLIB_PORT` changes the web port (8080). `BLIB_PUBLIC_HOSTS` lists the addresses browsers reach the gateway's WebRTC port (UDP 8189) at; the default, `127.0.0.1`, only works from this machine.

## Web app

Svelte 5, TypeScript, Tailwind CSS 4, in `web/`. With the stack running:

```sh
cd web && npm install && npm run dev
```

`npm run dev` serves the app with live reload and forwards `/api`, `/hls` and WHIP to the stack on port 8080. `npm run check` typechecks it.
