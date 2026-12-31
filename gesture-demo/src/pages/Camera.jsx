import { useEffect, useRef, useState } from 'react'
import { useNavigate } from "react-router";

import { createHandTracker } from './handTracker.js'
import { createObjectDetector } from './objectDetector.js'
import QuestionSheet from '../components/QuestionSheet'
import ScreenNav from '../components/ScreenNav'
import { useStudy } from '../state/study'
import targetIcon from '../assets/icons/target.svg'
import focusGuide from '../assets/icons/focus-guide.svg'
import rippleOuter from '../assets/icons/ripple-outer.svg'
import rippleInner from '../assets/icons/ripple-inner.svg'
import tapPointIcon from '../assets/icons/tap-point.svg'
import './Camera.css'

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

// Return the smallest object under a tapped point.
function tappedObject(point, objects) {
  return objects
    .filter(({ x, y, width, height }) =>
      point.x >= x && point.x <= x + width &&
      point.y >= y && point.y <= y + height
    )
    .sort((a, b) => a.width * a.height - b.width * b.height)[0]
}

// Clip path that covers everything except a rounded box around the object.
function aroundObject({ x, y, width, height }) {
  const radius = 28
  const corners = [[x, y, 180], [x + width, y, 270], [x + width, y + height, 0], [x, y + height, 90]]

  const points = corners.flatMap(([cx, cy, start], i) => {
    const inwardX = i === 0 || i === 3 ? 1 : -1
    const inwardY = i < 2 ? 1 : -1

    return [0, 22.5, 45, 67.5, 90].map(step => {
      const angle = (start + step) * Math.PI / 180
      const dx = radius * (inwardX + Math.cos(angle))
      const dy = radius * (inwardY + Math.sin(angle))
      return `calc(${cx * 100}% + ${dx.toFixed(1)}px) calc(${cy * 100}% + ${dy.toFixed(1)}px)`
    })
  })

  return `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${points.join(', ')}, ${points[0]}, 0 0)`
}

export default function App() {
  const videoRef = useRef(null)
  const [started, setStarted] = useState(true)
  const [cameraStatus, setStatus] = useState('')
  const [tip, setTip] = useState(null)
  const [objects, setObjects] = useState([])
  const [isPinching, setIsPinching] = useState(false)
  const [selectedObject, setSelectedObject] = useState(null)

  // Look only: video shape, last tapped point and the object the question sheet is about
  const [aspectRatio, setAspectRatio] = useState(3 / 4)
  const [tapPoint, setTapPoint] = useState(null)
  const [sheet, setSheet] = useState(null)
  const { firstInput, outputMode } = useStudy()

  const pinchingRef = useRef(false)
  const hoverRef = useRef(null)
  const objectsRef = useRef([])
  const lockRef = useRef(null)
  const smoothRef = useRef(null)

  // Navigation
  const nav = useNavigate()

  useEffect(() => {
    if (!selectedObject) return;

    return nav('/wordmap', {state : {name: selectedObject.name}});
  }, [selectedObject]);
  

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

          const detectedObjects = result.detections
          .filter(detection =>
            detection.categories[0] &&
            detection.categories[0].categoryName !== 'person'
          )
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

        objectsRef.current = detectedObjects
        setObjects(detectedObjects)

          lastDetection = now
        }


        const result = tracker.detectForVideo(video, performance.now())
        const hand = result.landmarks[0]

        if (hand) {
          const thumb = hand[4]
          const joint = hand[6]
          const fingertip = hand[8]
          const indexBase = hand[5]
          const pinkyBase = hand[17]

          // Calculate distances in image pixels
          const distance = (a, b) => Math.hypot(
            (a.x - b.x) * video.videoWidth,
            (a.y - b.y) * video.videoHeight
          )

          // Normalize pinch distance by palm width
          const palmWidth = distance(indexBase, pinkyBase)
          const pinchDistance = distance(thumb, fingertip)

          const pinchRatio = palmWidth > 1
            ? pinchDistance / palmWidth
            : Infinity

          // Gesture thresholds
         
          const LOCK_THRESHOLD = 0.32
          const PINCH_THRESHOLD = 0.20
          const RELEASE_THRESHOLD = 0.32

          // Calculate pointing direction
          const rawDx = fingertip.x - joint.x
          const rawDy = fingertip.y - joint.y

          const alpha = 0.55

          const previous = smoothRef.current

          const dx = previous
            ? previous.dx * (1 - alpha) + rawDx * alpha
            : rawDx

          const dy = previous
            ? previous.dy * (1 - alpha) + rawDy * alpha
            : rawDy

          smoothRef.current = { dx, dy }

          const length = Math.hypot(dx, dy)

          let currentTip = null

          if (length > 0.0001 ) {
            currentTip = {
              x: fingertip.x,
              y: fingertip.y,
              endX: fingertip.x + (dx / length) * 2,
              endY: fingertip.y + (dy / length) * 2,
            }
          }

          setTip(currentTip)

          // Find the object currently being pointed at
          const currentTarget = pointedObject(
            currentTip,
            objectsRef.current
          )

          // Release the pinch
          if (
            pinchingRef.current &&
            pinchRatio > RELEASE_THRESHOLD
          ) {
            pinchingRef.current = false
            setIsPinching(false)
            setSelectedObject(null)
            lockRef.current = null
            hoverRef.current = null
          }

          if (!pinchingRef.current) {
            // Update hover target
            if (pinchRatio >= LOCK_THRESHOLD) {
              hoverRef.current = currentTarget
              lockRef.current = null
            }

            // Lock target before fingers touch
            if (pinchRatio < LOCK_THRESHOLD && !lockRef.current) {
              lockRef.current = hoverRef.current || currentTarget
            }

            // Confirm selection
            if (pinchRatio < PINCH_THRESHOLD) {
              pinchingRef.current = true
              setIsPinching(true)

              const selected = lockRef.current || currentTarget

              setSelectedObject(selected)

              if (selected) {
                console.log('Selected object:', selected.name)
              }
            }
          }

        } else {
          // Reset when the hand disappears
          setTip(null)
          smoothRef.current = null
          setIsPinching(false)
          setSelectedObject(null)

          pinchingRef.current = false
          hoverRef.current = null
          lockRef.current = null
        }
         


      }

      frameId = requestAnimationFrame(detect)
    }

    async function start() {
      try {
        setStatus('Opening camera…')
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 640 },
            height: { ideal: 480 },
          },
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

  const hoverTarget = pointedObject(tip, objects)

  const target = isPinching
    ? selectedObject
    : hoverTarget

  const displayObjects = isPinching && selectedObject
    ? [
        ...objects.filter(object =>
          object.name !== selectedObject.name ||
          Math.hypot(
            object.x + object.width / 2 -
              (selectedObject.x + selectedObject.width / 2),
            object.y + object.height / 2 -
              (selectedObject.y + selectedObject.height / 2)
          ) > 0.1
        ),
        selectedObject,
      ]
    : objects

  // Stop the pointing line at the target's boundary

    const entry = tip && hoverTarget
  ? pointingEntry(tip, hoverTarget)
  : 1

  const lineEnd = tip
    ? {
        x: tip.x + (tip.endX - tip.x) * entry,
        y: tip.y + (tip.endY - tip.y) * entry,
      }
    : null

  // Open the sheet for the object being pointed at. Detection flickers, so it
  // stays open for a moment after the object is lost. A tapped object stays open.
  const targetName = target?.name

  useEffect(() => {
    if (targetName) {
      setSheet({ name: targetName, by: 'gesture' })
      return
    }

    const timer = setTimeout(() => {
      setSheet(current => current?.by === 'gesture' ? null : current)
    }, 1500)
    return () => clearTimeout(timer)
  }, [targetName])

  const focused = target ?? displayObjects.find(object => object.name === sheet?.name)

  const handleTap = (event) => {
    const frame = event.currentTarget.getBoundingClientRect()
    const point = {
      x: (event.clientX - frame.left) / frame.width,
      y: (event.clientY - frame.top) / frame.height,
    }
    const object = tappedObject(point, objects)

    setTapPoint(point)
    setSheet(object ? { name: object.name, by: 'touch' } : null)
  }

  const askWhat = () => outputMode === 'audio'
    ? nav('/answer', { state: sheet })
    : nav('/wordmap', { state: { name: sheet.name } })

  const ready = started && cameraStatus === 'Show your hand'
  const looking = ready && objects.length === 0 && !sheet

  const hint = !ready
    ? cameraStatus
    : looking
      ? 'Looking for objects'
      : firstInput === 'touch'
        ? 'Tap an object to ask about it'
        : 'Point at an object to ask about it'

  return (
    <main className="fullscreen camera">
      {/* The frame has the shape of the video and covers the screen, so
          positions in % of the video stay correct */}
      <div className="camera__frame" style={{ '--ratio': aspectRatio }} onClick={handleTap}>
        {!selectedObject && <video
          ref={videoRef}
          muted
          playsInline
          onResize={(event) => {
            const { videoWidth, videoHeight } = event.currentTarget
            if (videoWidth && videoHeight) setAspectRatio(videoWidth / videoHeight)
          }}
        />}

        {started && focused && (
          <div className="camera__blur" style={{ clipPath: aroundObject(focused) }} />
        )}

        {started && displayObjects.map((object, index) => (
          <div
            key={index}
            className={`detection ${object === focused ? 'detection--focused' : ''} ${object === target && isPinching ? 'detection--pinched' : ''}`}
            style={{
              left: `${object.x * 100}%`,
              top: `${object.y * 100}%`,
              width: `${object.width * 100}%`,
              height: `${object.height * 100}%`,
            }}
          >
            <span className="detection__label text-15">
              <span className="detection__name bold">{object.name}</span>
              {object === focused && (
                <span className="muted">
                  {isPinching || sheet?.by === 'touch' ? 'selected' : 'detected'}
                </span>
              )}
            </span>
          </div>
        ))}

        {started && tip && lineEnd && !isPinching &&
          Math.hypot(
            lineEnd.x - tip.x,
            lineEnd.y - tip.y
          ) > 0.005 && (
            <svg className="camera__line" viewBox="0 0 1000 1000" preserveAspectRatio="none">
              <line
                x1={tip.x * 1000}
                y1={tip.y * 1000}
                x2={lineEnd.x * 1000}
                y2={lineEnd.y * 1000}
                stroke="white"
                strokeWidth="5"
                strokeDasharray="1 18"
                strokeLinecap="round"
                fill="none"
                opacity="0.9"
              />
            </svg>
        )}

        {started && tip && (
          <span
            className={`fingertip ${isPinching ? 'fingertip--pinched' : ''}`}
            style={{ left: `${tip.x * 100}%`, top: `${tip.y * 100}%` }}
          />
        )}

        {sheet?.by === 'touch' && tapPoint && (
          <span className="tap" style={{ left: `${tapPoint.x * 100}%`, top: `${tapPoint.y * 100}%` }}>
            <img src={rippleOuter} alt="" />
            <img src={rippleInner} alt="" />
            <img src={tapPointIcon} alt="" />
          </span>
        )}
      </div>

      <div className="camera__shade" />
      {looking && <img className="camera__guide" src={focusGuide} alt="" />}

      <ScreenNav />

      {hint && (
        <p className="camera__hint text-15 semibold" role="status">
          {ready && !looking
            ? <img className="camera__target" src={targetIcon} alt="" />
            : <span className="camera__dots" aria-hidden="true"><i /><i /><i /></span>}
          {hint}
        </p>
      )}

      {!started && (
        <button type="button" className="camera__retry primary-button text-17 semibold"
          onClick={() => setStarted(true)}>
          Start camera
        </button>
      )}

      {ready && sheet && <QuestionSheet name={sheet.name} onAskWhat={askWhat} />}
    </main>
  )
}
