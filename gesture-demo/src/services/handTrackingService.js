import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision'

export async function createHandTracker() {
  const vision = await FilesetResolver.forVisionTasks('/wasm')

  return HandLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: '/hand_landmarker.task',
      delegate: 'GPU',
    },
    runningMode: 'VIDEO',
    numHands: 1,
  })
}