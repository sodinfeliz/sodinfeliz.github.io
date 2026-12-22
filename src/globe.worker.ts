import { project, type View } from './globeProjection'

let atlas: ImageData
async function load(url: string) {
  const image = await createImageBitmap(await (await fetch(url)).blob())
  // Stay on the CPU. Reading pixels back from the GPU would hold up the page's own frames.
  const ctx = new OffscreenCanvas(image.width, image.height).getContext('2d', {
    willReadFrequently: true,
  })!
  ctx.drawImage(image, 0, 0)
  atlas = ctx.getImageData(0, 0, image.width, image.height)
}

self.onmessage = ({ data }: MessageEvent<string | { view: View; frame: ImageData }>) => {
  if (typeof data === 'string') {
    load(data).then(
      () => self.postMessage(true),
      () => self.postMessage(false),
    )
    return
  }
  project(atlas, data.frame, data.view)
  self.postMessage(data, { transfer: [data.frame.data.buffer] })
}
