import { useCallback, useEffect, useRef, useState } from 'react'

let api
const loadApi = () => {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  api ??= new Promise((resolve) => {
    window.onYouTubeIframeAPIReady = () => resolve(window.YT)
    document.head.appendChild(Object.assign(document.createElement('script'), { src: 'https://www.youtube.com/iframe_api' }))
  })
  return api
}

// Plays a YouTube video's audio through a hidden player, looping from startSeconds.
export function useYouTubeAudio(videoId, startSeconds = 0) {
  const host = useRef(null)
  const player = useRef(null)
  const ready = useRef(false)
  const wanted = useRef(false) // the guest wants music, even if the player is still loading
  const [playing, setPlaying] = useState(false)

  const start = () => {
    player.current.unMute()
    player.current.setVolume(80)
    player.current.playVideo()
  }

  useEffect(() => {
    if (!videoId) return
    let cancelled = false
    loadApi().then((YT) => {
      if (cancelled) return
      // YouTube replaces its target element, so give it a child React doesn't own.
      const target = host.current.appendChild(document.createElement('div'))
      player.current = new YT.Player(target, {
        videoId,
        width: 200,
        height: 200,
        playerVars: { start: startSeconds, controls: 0, disablekb: 1, playsinline: 1, rel: 0, fs: 0, iv_load_policy: 3 },
        events: {
          onReady: () => { ready.current = true; if (wanted.current) start() },
          onStateChange: ({ data, target: p }) => {
            if (data === YT.PlayerState.PLAYING) setPlaying(true)
            if (data === YT.PlayerState.PAUSED) setPlaying(false)
            if (data === YT.PlayerState.ENDED) { p.seekTo(startSeconds, true); p.playVideo() }
          },
          onError: ({ data }) => { console.warn('YouTube player error', data); setPlaying(false) },
        },
      })
    })
    // Go quiet when the guest leaves the page, and resume when they return.
    const onVisibility = () => {
      if (!ready.current || !wanted.current) return
      document.hidden ? player.current.pauseVideo() : player.current.playVideo()
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', onVisibility)
      player.current?.destroy?.()
      player.current = null
      ready.current = false
    }
  }, [videoId, startSeconds])

  const play = useCallback(() => { wanted.current = true; if (ready.current) start() }, [])
  const toggle = () => {
    if (!playing) return play()
    wanted.current = false
    player.current.pauseVideo()
  }
  return { host, playing, play, toggle }
}
