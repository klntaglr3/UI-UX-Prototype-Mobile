import { useEffect, useState } from 'react'

/*
 * Totoong face tracking (MediaPipe Face Landmarker) para sa distansya ng mukha.
 * Hindi nito binabago ang timeline ng Liveness: nagbibigay lang ng status para sa gabay sa screen.
 *   status: 'idle' | 'loading' | 'none' | 'far' | 'ok' | 'close' | 'unavailable'
 * Para offline/self-hosted: ilagay ang wasm folder at face_landmarker.task sa /public at palitan ang dalawang URL sa baba.
 */
const WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
const MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'

// Lapad ng mukha (landmark 234 -> 454) bilang bahagi ng lapad ng frame
export const FAR_BELOW = 0.34
export const CLOSE_ABOVE = 0.70
const STABLE = 3 // ilang magkakasunod na frame bago magpalit ng status (iwas kutitap)
const IDLE = { status: 'idle', ratio: 0 }

export default function useFaceGuidance(videoRef, active) {
  const [g, setG] = useState(IDLE)

  useEffect(() => {
    if (!active) { setG(IDLE); return undefined }
    let stop = false, raf = 0, lm = null, lastT = 0, cand = '', streak = 0
    setG({ status: 'loading', ratio: 0 })

    ;(async () => {
      try {
        const { FilesetResolver, FaceLandmarker } = await import('@mediapipe/tasks-vision')
        const fileset = await FilesetResolver.forVisionTasks(WASM)
        const make = (delegate) => FaceLandmarker.createFromOptions(fileset, { baseOptions: { modelAssetPath: MODEL, delegate }, runningMode: 'VIDEO', numFaces: 1 })
        try { lm = await make('GPU') } catch { lm = await make('CPU') }
        if (stop) { lm.close(); return }

        const loop = (now) => {
          raf = requestAnimationFrame(loop)
          const v = videoRef.current
          if (!v || v.readyState < 2 || now - lastT < 90) return // ~11 fps ay sapat at magaan sa mobile
          lastT = now
          const f = lm.detectForVideo(v, now).faceLandmarks?.[0]
          let status = 'none', ratio = 0
          if (f) {
            ratio = Math.abs(f[454].x - f[234].x)
            status = ratio < FAR_BELOW ? 'far' : ratio > CLOSE_ABOVE ? 'close' : 'ok'
          }
          streak = status === cand ? streak + 1 : 1
          cand = status
          if (streak >= STABLE) setG((p) => (p.status === status ? p : { status, ratio }))
        }
        raf = requestAnimationFrame(loop)
      } catch {
        if (!stop) setG({ status: 'unavailable', ratio: 0 }) // tahimik na babalik sa dating gabay
      }
    })()

    return () => { stop = true; cancelAnimationFrame(raf); lm?.close() }
  }, [active, videoRef])

  return g
}