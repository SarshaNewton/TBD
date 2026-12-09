import { useEffect, useRef, useState } from 'react'
import { createHandTracker } from './handTracker.js'
import { createObjectDetector } from './objectDetector.js'

export default function App() {
  const videoRef = useRef(null)
  const [started, setStarted] = useState(false)
  const [status, setStatus] = useState('')
  const [tip, setTip] = useState(null)
  const [objects, setObjects] = useState([])

  useEffect(() => {
    if (!started) return

    const video = videoRef.current
    let stream
    let tracker
    let objectDetector
    let frameId
    let lastDetection = -Infinity
    let stopped = false
    let lastTime = -1

    function detect() {
      if (stopped) return

      if (video.readyState >= 2 && video.currentTime !== lastTime) {
        lastTime = video.currentTime

        const now = performance.now()

        // Object detection
        if (now - lastDetection >= 100) {
          const result = objectDetector.detectForVideo(video, now)

          console.log(result.detections)

          setObjects(
            result.detections.map(detection => {
              const box = detection.boundingBox
              const category = detection.categories[0]

              return {
                name: category.categoryName,
                confidence: category.score,
                x: box.originX / video.videoWidth,
                y: box.originY / video.videoHeight,
                width: box.width / video.videoWidth,
                height: box.height / video.videoHeight,
              }
            })
          )

          lastDetection = now
        }


        const result = tracker.detectForVideo(video, performance.now())
        // MediaPipe number 8 
        const hand = result.landmarks[0]
        if (hand) {
         const joint = hand[7]     // 
         const fingertip = hand[8] // 
          setTip({
          x: fingertip.x,
          y: fingertip.y,
          endX: fingertip.x + 3 * (fingertip.x - joint.x),
          endY: fingertip.y + 3 * (fingertip.y - joint.y),
          })
} else {
  setTip(null)
}
      }

      frameId = requestAnimationFrame(detect)
    }

    async function start() {
      try {
        setStatus('Opening camera…')
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        })
        if (stopped) {
          stream.getTracks().forEach(track => track.stop())
          return
        }

        video.srcObject = stream
        await video.play()
        if (stopped) return

        setStatus('Loading hand tracker…')
        tracker = await createHandTracker()
        if (stopped) {
          tracker.close()
          return
        }

        setStatus('Loading object detector…')

        objectDetector = await createObjectDetector()

        if (stopped) {
          objectDetector.close()
          return
        }

        setStatus('Show your hand')
        detect()
      } catch (error) {
        if (!stopped) {
          setStatus(`Could not start: ${error.message}`)
          setStarted(false)
        }
      }
    }

    start()

    return () => {
      stopped = true
      cancelAnimationFrame(frameId)
      stream?.getTracks().forEach(track => track.stop())
      tracker?.close()
      objectDetector?.close()
      video.srcObject = null
    }
  }, [started])

  return (
    <main>
      <h1>Gesture Demo</h1>
      {!started && (
        <button onClick={() => setStarted(true)}>Start camera</button>
      )}
      <p>{status}</p>

      <div style={{ position: 'relative', width: '100%', maxWidth: 640 }}>
        <video
          ref={videoRef}
          muted
          playsInline
          style={{ display: 'block', width: '100%' }}
        />
        {started && objects.map((object, index) => (
          <div
            key={index}
            style={{
              position: 'absolute',
              left: `${object.x * 100}%`,
              top: `${object.y * 100}%`,
              width: `${object.width * 100}%`,
              height: `${object.height * 100}%`,
              border: '2px solid cyan',
              boxSizing: 'border-box',
              pointerEvents: 'none',
            }}
          >
            <span style={{
              background: 'cyan',
              color: 'black',
              padding: '2px 6px',
              fontSize: 14,
            }}>
              {object.name} {Math.round(object.confidence * 100)}%
            </span>
          </div>
        ))}

        {started && tip && (
          <svg
            viewBox="0 0 1 1"
            preserveAspectRatio="none"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none',
            }}
           >
            <line
              x1={tip.x}
              y1={tip.y}
              x2={tip.endX}
              y2={tip.endY}
              stroke="lime"
              strokeWidth="4"
              vectorEffect="non-scaling-stroke"
            />
            <rect
              x="0.65"
              y="0.25"
              width="0.25"
              height="0.30"
              fill="none"
              stroke={
                tip.endX >= 0.65 && tip.endX <= 0.90 &&
                tip.endY >= 0.25 && tip.endY <= 0.55
                  ? 'lime'
                  : 'white'
              }
              strokeWidth="4"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        )}
        {started && tip && (
          <span style={{
            position: 'absolute',
            left: `${tip.x * 100}%`,
            top: `${tip.y * 100}%`,
            transform: 'translate(-50%, -50%)',
            width: 14,
            height: 14,
            borderRadius: '50%',
            background: 'red',
            border: '2px solid white',
            pointerEvents: 'none',
          }} />
        )}
      </div>
    </main>
  )
}