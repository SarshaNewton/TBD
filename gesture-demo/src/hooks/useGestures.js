import {useState, useEffect, useRef} from 'react'

import {getPointingRay, getPinchRatio, pointedObject} from '../services/gestureService'

const LOCK_THRESHOLD = 0.32
const PINCH_THRESHOLD = 0.20
const RELEASE_THRESHOLD = 0.32

export function useGestures(handLandmarks, objects, videoRef) {
    const pointingRay = getPointingRay(handLandmarks)
    const targetObject = pointedObject(pointingRay, objects)
    const [selectedObject, setSelectedObject] = useState(null)

    const lockRef = useRef(null)
    const hoverRef = useRef(null)
    const pinchingRef = useRef(false)

    useEffect(() => {
        if (!handLandmarks) {
            pinchingRef.current = false
            hoverRef.current = null
            lockRef.current = null

            return
        }

        const target = targetObject
        const pinchRatio = getPinchRatio(handLandmarks, videoRef.current)

        // Release an existing pinch
        if (pinchingRef.current && pinchRatio > RELEASE_THRESHOLD) {
            pinchingRef.current = false
            lockRef.current = null
            hoverRef.current = null
            setSelectedObject(null)
        }

        if (!pinchingRef.current) {
            // Update the hover target while fingers are apart
            if(pinchRatio >= LOCK_THRESHOLD) {
                hoverRef.current = target
                lockRef.current = null
            }

            // Lock the hover target when fingers are close together
            if (pinchRatio < LOCK_THRESHOLD && !lockRef.current) {
                lockRef.current = hoverRef.current || target
            }

            // Confirm the selection
            if(pinchRatio < PINCH_THRESHOLD){
                pinchingRef.current = true
                setSelectedObject(lockRef.current || target)
            }
        }

    }, [handLandmarks, objects, videoRef])

    return {pointingRay, targetObject, selectedObject}
}