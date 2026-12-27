export function getPointingRay(handLandmarks) {
    if (!handLandmarks) return null

    const joint = handLandmarks[6]
    const fingertip = handLandmarks[8]

    const dx = fingertip.x - joint.x
    const dy = fingertip.y - joint.y

    const length = Math.hypot(dx, dy)

    if (length < 0.0001) return null

    return {
        x: fingertip.x,
        y: fingertip.y,
        endX: fingertip.x + (dx / length) * 2,
        endY: fingertip.y + (dy / length) * 2
    }
}

// Return the first point where the pointing line touches the box,
// measured from 0 (fingertip) to 1 (end of the line).
// Return Infinity if the line misses the box.
export function pointingEntry(tip, box) {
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

export function pointedObject(tip, objects) {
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

export function getPinchRatio(handLandmarks, video) {
    if (!handLandmarks || !video?.videoWidth) return Infinity

    const distance = (a, b) => Math.hypot(
        (a.x - b.x) * video.videoWidth,
        (a.y - b.y) * video.videoHeight
    )

    const palmWidth = distance(handLandmarks[5], handLandmarks[17])
    const pinchDistance = distance(handLandmarks[4], handLandmarks[8])

    return palmWidth > 1
        ? pinchDistance / palmWidth
        : Infinity
}

