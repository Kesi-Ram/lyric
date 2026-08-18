import { useState, useRef, useEffect } from 'react'
import { rawLyrics } from './lyrics.js'
import './App.css'  

function parseLRC(raw) {
  const lines = raw.split('\n')
  const result = []

  for (const line of lines) {
    const match = line.match(/\[(\d{2}):(\d{2})\.(\d{2,3})\](.*)/)
    if (!match) continue

    const [, min, sec, frac, text] = match
    const fracSeconds = frac.length === 3 ? Number(frac) / 1000 : Number(frac) / 100
    const time = Number(min) * 60 + Number(sec) + fracSeconds

    result.push({ time, text: text.trim() })
  }

  return result
}

const OFFSET = 0.5

const lyrics = parseLRC(rawLyrics).map(line => ({
  ...line,
  time: line.time + OFFSET
}))

function App() {
  const [currentTime, setCurrentTime] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const audioRef = useRef(null)
  const STOP_AT = 65 // seconds

  const activeIndex = lyrics.findIndex((line, i) => {
    const nextLine = lyrics[i + 1]
    return currentTime >= line.time && (!nextLine || currentTime < nextLine.time)
  })

  useEffect(() => {
    const audio = audioRef.current
    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime)
      if (audio.currentTime >= STOP_AT) {
        audio.pause()
        audio.currentTime = STOP_AT
      }
    }
    audio.addEventListener('timeupdate', handleTimeUpdate)
    return () => audio.removeEventListener('timeupdate', handleTimeUpdate)
  }, [])

  return (
    <div>
      <audio
  ref={audioRef}
  src="/Wag Mong Aminin.mp3"
  autoPlay
  controls
  onPlay={() => setIsPlaying(true)}
  onPause={() => setIsPlaying(false)}
/>
      <h1>{lyrics[activeIndex]?.text ?? '...'}</h1>
      <div className={`app ${isPlaying ? 'playing' : ''}`}>
      </div>
    </div>
  )
}

export default App