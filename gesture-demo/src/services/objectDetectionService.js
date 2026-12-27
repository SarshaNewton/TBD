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
