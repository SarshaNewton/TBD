import { useEffect, useRef, useState } from 'react'
import { createHandTracker } from '../handTracker.js'
import { createObjectDetector } from '../objectDetector.js'

// Return the first point where the pointing line touches the box,
// measured from 0 (fingertip) to 1 (end of the line).
// Return Infinity if the line misses the box.
function pointingEntry(tip, box) {
  let entry = 0
  let exit = 1

  const axes = [
    [tip.x, tip.endX - tip.x, box.x, box.x + box.width],
    [tip.y, tip.endY - tip.y, box.y, box.y + box.height],
  ]

  for (const [start, delta, min, max] of axes) {
    if (delta === 0) {
      if (start < min || start > max) return Infinity
      continue
    }

    const a = (min - start) / delta
    const b = (max - start) / delta
    entry = Math.max(entry, Math.min(a, b))
    exit = Math.min(exit, Math.max(a, b))

    if (entry > exit) return Infinity
  }

  return entry
}

// Find the first object the pointing line touches, starting at the fingertip.
function pointedObject(tip, objects) {
  if (!tip) return null

  let nearest = null
  let firstEntry = Infinity

  for (const object of objects) {
    const entry = pointingEntry(tip, object)
    if (entry < firstEntry) {
      nearest = object
      firstEntry = entry
    }
  }

  return nearest
}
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
              result.detections
              .filter(detection => detection.categories[0]?.categoryName !== 'person')
              .map(detection => {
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

  const target = pointedObject(tip, objects)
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
              border: '2px solid',
              borderColor: object === target ? 'yellow' : 'cyan',
              boxSizing: 'border-box',
              pointerEvents: 'none',
            }}
          >
            <span style={{
              background: object === target ? 'yellow' : 'cyan',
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