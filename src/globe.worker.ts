import { project, type View } from './globeProjection'

let atlas: ImageData
self.onmessage = ({ data }: MessageEvent<ImageData | { view: View; frame: ImageData }>) => {
  if (data instanceof ImageData) {
    atlas = data
    return
  }
  project(atlas, data.frame, data.view)
  self.postMessage(data, { transfer: [data.frame.data.buffer] })
}
