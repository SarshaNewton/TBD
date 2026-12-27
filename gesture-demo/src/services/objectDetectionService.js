import { FilesetResolver, ObjectDetector } from '@mediapipe/tasks-vision'

export async function createObjectDetector() {
  const vision = await FilesetResolver.forVisionTasks('/wasm')

  return ObjectDetector.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: '/efficientdet_lite0.tflite',
    },
    runningMode: 'VIDEO',
    scoreThreshold: 0.5,
    maxResults: 10,
  })
}

export function normalizeDetections(detections, video){
    return detections.filter(detection => detection.categories[0] && detection.boundingBox && detection.categories[0].categoryName != 'person')
        .map(detection => {
            const box = detection.boundingBox;
            const category = detection.categories[0];

            return {
                name: category.categoryName,
                confidence: category.score,
                x: box.originX / video.videoWidth,
                y: box.originY / video.videoHeight,
                width: box.width / video.videoWidth,
                height: box.height / video.videoHeight,
            }
        }
    )
}
