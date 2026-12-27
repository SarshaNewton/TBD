// import { useEffect, useRef, useState } from 'react'
// import { useNavigate } from "react-router";

// import { createHandTracker } from './gesture-demo/src/services/handTrackingService.js'
// import { createObjectDetector } from './gesture-demo/src/services/objectDetectionService.js'

// // Return the first point where the pointing line touches the box,
// // measured from 0 (fingertip) to 1 (end of the line).
// // Return Infinity if the line misses the box.
// function pointingEntry(tip, box) {
//   let entry = 0
//   let exit = 1

//   const axes = [
//     [tip.x, tip.endX - tip.x, box.x, box.x + box.width],
//     [tip.y, tip.endY - tip.y, box.y, box.y + box.height],
//   ]

//   for (const [start, delta, min, max] of axes) {
//     if (delta === 0) {
//       if (start < min || start > max) return Infinity
//       continue
//     }

//     const a = (min - start) / delta
//     const b = (max - start) / delta
//     entry = Math.max(entry, Math.min(a, b))
//     exit = Math.min(exit, Math.max(a, b))

//     if (entry > exit) return Infinity
//   }

//   return entry
// }

// // Find the first object the pointing line touches, starting at the fingertip.
// function pointedObject(tip, objects) {
//   if (!tip) return null

//   let nearest = null
//   let firstEntry = Infinity

//   for (const object of objects) {
//     const entry = pointingEntry(tip, object)
//     if (entry < firstEntry) {
//       nearest = object
//       firstEntry = entry
//     }
//   }

//   return nearest
// }
// export default function App() {
//   const videoRef = useRef(null)
//   const [started, setStarted] = useState(false)
//   const [cameraStatus, setStatus] = useState('')
//   const [tip, setTip] = useState(null)
//   const [objects, setObjects] = useState([])
//   const [isPinching, setIsPinching] = useState(false)
//   const [selectedObject, setSelectedObject] = useState(null)

//   const pinchingRef = useRef(false)
//   const hoverRef = useRef(null)
//   const objectsRef = useRef([])
//   const lockRef = useRef(null)
//   const smoothRef = useRef(null)

//   // Navigation
//   const nav = useNavigate()

//   useEffect(() => {
//     if (!selectedObject) return;

//     return nav('/wordmap', {state : {name: selectedObject.name}});
//   }, [selectedObject]);
  

//   useEffect(() => {
//     if (!started) return

//     const video = videoRef.current
//     let stream
//     let tracker
//     let objectDetector
//     let frameId
//     let lastDetection = -Infinity
//     let stopped = false
//     let lastTime = -1

//     function detect() {
//       if (stopped) return

//       if (video.readyState >= 2 && video.currentTime !== lastTime) {
//         lastTime = video.currentTime

//         const now = performance.now()

//         // Object detection
//         if (now - lastDetection >= 100) {
//           const result = objectDetector.detectForVideo(video, now)

//           const detectedObjects = result.detections
//           .filter(detection =>
//             detection.categories[0] &&
//             detection.categories[0].categoryName !== 'person'
//           )
//           .map(detection => {
//             const box = detection.boundingBox
//             const category = detection.categories[0]

//             return {
//               name: category.categoryName,
//               confidence: category.score,
//               x: box.originX / video.videoWidth,
//               y: box.originY / video.videoHeight,
//               width: box.width / video.videoWidth,
//               height: box.height / video.videoHeight,
//             }
//           })

//         objectsRef.current = detectedObjects
//         setObjects(detectedObjects)

//           lastDetection = now
//         }


//         const result = tracker.detectForVideo(video, performance.now())
//         const hand = result.landmarks[0]

//         if (hand) {
//           const thumb = hand[4]
//           const joint = hand[6]
//           const fingertip = hand[8]
//           const indexBase = hand[5]
//           const pinkyBase = hand[17]

//           // Calculate distances in image pixels
//           const distance = (a, b) => Math.hypot(
//             (a.x - b.x) * video.videoWidth,
//             (a.y - b.y) * video.videoHeight
//           )

//           // Normalize pinch distance by palm width
//           const palmWidth = distance(indexBase, pinkyBase)
//           const pinchDistance = distance(thumb, fingertip)

//           const pinchRatio = palmWidth > 1
//             ? pinchDistance / palmWidth
//             : Infinity

//           // Gesture thresholds
         
//           const LOCK_THRESHOLD = 0.32
//           const PINCH_THRESHOLD = 0.20
//           const RELEASE_THRESHOLD = 0.32

//           // Calculate pointing direction
//           const rawDx = fingertip.x - joint.x
//           const rawDy = fingertip.y - joint.y

//           const alpha = 0.55

//           const previous = smoothRef.current

//           const dx = previous
//             ? previous.dx * (1 - alpha) + rawDx * alpha
//             : rawDx

//           const dy = previous
//             ? previous.dy * (1 - alpha) + rawDy * alpha
//             : rawDy

//           smoothRef.current = { dx, dy }

//           const length = Math.hypot(dx, dy)

//           let currentTip = null

//           if (length > 0.0001 ) {
//             currentTip = {
//               x: fingertip.x,
//               y: fingertip.y,
//               endX: fingertip.x + (dx / length) * 2,
//               endY: fingertip.y + (dy / length) * 2,
//             }
//           }

//           setTip(currentTip)

//           // Find the object currently being pointed at
//           const currentTarget = pointedObject(
//             currentTip,
//             objectsRef.current
//           )

//           // Release the pinch
//           if (
//             pinchingRef.current &&
//             pinchRatio > RELEASE_THRESHOLD
//           ) {
//             pinchingRef.current = false
//             setIsPinching(false)
//             setSelectedObject(null)
//             lockRef.current = null
//             hoverRef.current = null
//           }

//           if (!pinchingRef.current) {
//             // Update hover target
//             if (pinchRatio >= LOCK_THRESHOLD) {
//               hoverRef.current = currentTarget
//               lockRef.current = null
//             }

//             // Lock target before fingers touch
//             if (pinchRatio < LOCK_THRESHOLD && !lockRef.current) {
//               lockRef.current = hoverRef.current || currentTarget
//             }

//             // Confirm selection
//             if (pinchRatio < PINCH_THRESHOLD) {
//               pinchingRef.current = true
//               setIsPinching(true)

//               const selected = lockRef.current || currentTarget

//               setSelectedObject(selected)

//               if (selected) {
//                 console.log('Selected object:', selected.name)
//               }
//             }
//           }

//         } else {
//           // Reset when the hand disappears
//           setTip(null)
//           smoothRef.current = null
//           setIsPinching(false)
//           setSelectedObject(null)

//           pinchingRef.current = false
//           hoverRef.current = null
//           lockRef.current = null
//         }
         


//       }

//       frameId = requestAnimationFrame(detect)
//     }

//     async function start() {
//       try {
//         setStatus('Opening camera…')
//         stream = await navigator.mediaDevices.getUserMedia({
//           video: {
//             facingMode: { ideal: 'environment' },
//             width: { ideal: 640 },
//             height: { ideal: 480 },
//           },
//           audio: false,
//         })
//         if (stopped) {
//           stream.getTracks().forEach(track => track.stop())
//           return
//         }

//         video.srcObject = stream
//         await video.play()
//         if (stopped) return

//         setStatus('Loading hand tracker…')
//         tracker = await createHandTracker()
//         if (stopped) {
//           tracker.close()
//           return
//         }

//         setStatus('Loading object detector…')

//         objectDetector = await createObjectDetector()

//         if (stopped) {
//           objectDetector.close()
//           return
//         }

//         setStatus('Show your hand')
//         detect()
//       } catch (error) {
//         if (!stopped) {
//           setStatus(`Could not start: ${error.message}`)
//           setStarted(false)
//         }
//       }
//     }

//     start()

//     return () => {
//       stopped = true
//       cancelAnimationFrame(frameId)
//       stream?.getTracks().forEach(track => track.stop())
//       tracker?.close()
//       objectDetector?.close()
//       video.srcObject = null
//     }
//   }, [started])

//   const hoverTarget = pointedObject(tip, objects)

//   const target = isPinching
//     ? selectedObject
//     : hoverTarget

//   const displayObjects = isPinching && selectedObject
//     ? [
//         ...objects.filter(object =>
//           object.name !== selectedObject.name ||
//           Math.hypot(
//             object.x + object.width / 2 -
//               (selectedObject.x + selectedObject.width / 2),
//             object.y + object.height / 2 -
//               (selectedObject.y + selectedObject.height / 2)
//           ) > 0.1
//         ),
//         selectedObject,
//       ]
//     : objects

//   // Stop the pointing line at the target's boundary

//     const entry = tip && hoverTarget
//   ? pointingEntry(tip, hoverTarget)
//   : 1

//   const lineEnd = tip
//     ? {
//         x: tip.x + (tip.endX - tip.x) * entry,
//         y: tip.y + (tip.endY - tip.y) * entry,
//       }
//     : null

//   return (
//     <main>
//       <h1>Gesture Demo</h1>
//       {!started && (
//         <button onClick={() => setStarted(true)}>Start camera</button>
//       )}

//     <p>
//       {isPinching && selectedObject
//         ? `Selected: ${selectedObject.name}`
//         : isPinching
//           ? 'Pinching'
//           : hoverTarget
//             ? `Hovering: ${hoverTarget.name}`
//             : tip
//               ? 'Pointing'
//               : cameraStatus}
//     </p>

//       <div style={{ position: 'relative', width: '100%', maxWidth: 640 }}>
//         {!selectedObject &&<video
//           ref={videoRef}
//           muted
//           playsInline
//           style={{ display: 'block', width: '100%' }}
//         />}
      
//           {started && displayObjects.map((object, index) => (
//         <div
//           key={index}
//           style={{
//             position: 'absolute',
//             left: `${object.x * 100}%`,
//             top: `${object.y * 100}%`,
//             width: `${object.width * 100}%`,
//             height: `${object.height * 100}%`,

//             border: object === target
//             ? isPinching
//               ? '3px solid #2DD4BF'
//               : '2px solid white'
//             : 'none',

//             borderRadius: 8,
//             boxSizing: 'border-box',
//             pointerEvents: 'none',
//           }}
//         >
//           <span style={{
//             position: 'absolute',
//             top: 0,
//             left: 0,

//             background: object === target
//             ? isPinching
//               ? '#2DD4BF'
//               : 'white'
//             : 'transparent',

//             color: object === target
//               ? '#222'
//               : 'white',

//             padding: '3px 7px',
//             borderRadius: 5,
//             fontSize: object === target ? 14 : 12,
//             fontWeight: object === target ? 600 : 400,

//             textShadow: object === target
//               ? 'none'
//               : '0 1px 4px rgba(0,0,0,0.9)',

//             whiteSpace: 'nowrap',
//           }}>
//             {object.name}
//           </span>
//         </div>
//       ))}

        

//           {started && tip && lineEnd && !isPinching &&
//             Math.hypot(
//               lineEnd.x - tip.x,
//               lineEnd.y - tip.y
//             ) > 0.005 && (
            
//               <svg
//               viewBox="0 0 1000 1000"
//               preserveAspectRatio="none"
//               style={{
//                 position: 'absolute',
//                 inset: 0,
//                 width: '100%',
//                 height: '100%',
//                 pointerEvents: 'none',
//                 overflow: 'hidden',
//                 background: 'transparent',
//               }}
//             >
//               <line
//                 x1={tip.x * 1000}
//                 y1={tip.y * 1000}
//                 x2={lineEnd.x * 1000}
//                 y2={lineEnd.y * 1000}
//                 stroke="white"
//                 strokeWidth="5"
//                 strokeDasharray="1 18"
//                 strokeLinecap="round"
//                 fill="none"
//                 opacity="0.9"
//               />
//             </svg>
//         )}
        
//         {started && tip && (
//         <span style={{
//           position: 'absolute',
//           left: `${tip.x * 100}%`,
//           top: `${tip.y * 100}%`,
//           transform: 'translate(-50%, -50%)',

//           width: 12,
//           height: 12,
//           borderRadius: '50%',

//           background: 'rgba(255,255,255,0.35)',
//           border: '2px solid white',
//           boxShadow: '0 0 6px rgba(0,0,0,0.3)',

//           pointerEvents: 'none',
//         }} />
//       )}
//       </div>
//     </main>
//   )
// }