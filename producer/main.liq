# Placeholder producer: shows the feed published at path `test`, a test pattern
# while there is none, and writes the result as HLS.
gateway = environment.get(default="localhost", "BLIB_GATEWAY")
hls_dir = environment.get(default="/var/cache/liquidsoap/hls", "BLIB_HLS_DIR")

settings.frame.video.width := 1280
settings.frame.video.height := 720

# RTSP carries every codec browsers publish; low-delay decoding avoids
# FFmpeg's frame-threading delay.
feed =
  input.ffmpeg(
    string_args=[("rtsp_transport", "tcp"), ("video.flags", "low_delay")],
    "rtsp://#{gateway}:8554/test"
  )

placeholder =
  source(
    {
      audio=source.tracks(blank()).audio,
      video=source.tracks(video.testsrc()).video
    }
  )

program = fallback([feed, placeholder])

harbor.http.register.simple(
  port=8000,
  method="GET",
  "/api/health",
  fun (_) ->
    http.response(
      content_type="application/json",
      data=json.stringify({feed=feed.is_ready()})
    )
)

output.file.hls(
  playlist="program.m3u8",
  segment_duration=2.,
  segments=5,
  hls_dir,
  [
    (
      "720p",
      %ffmpeg(
        format = "mpegts",
        %audio(codec = "aac", b = "128k"),
        %video(
          codec = "libx264",
          preset = "veryfast",
          tune = "zerolatency",
          g = 25,
          b = "2500k"
        )
      )
    )
  ],
  program
)
