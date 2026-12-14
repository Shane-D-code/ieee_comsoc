# Archive printer (Events section)

A scroll-driven 3D printer beside "Moments between the sessions". The lid opens and a ribbon
of chapter photographs feeds out as the visitor scrolls.

## Where things live
| Path | Purpose |
|---|---|
| `src/components/printer/PrinterStage.tsx` | React wrapper: lazy loading, scroll progress, still-image fallback |
| `src/components/printer/createPrinterScene.ts` | Three.js scene, camera, lights, animation control |
| `src/components/printer/RibbonGallery.tsx` | Canvas film strip below the printer: scroll and drag movement |
| `src/components/printer/filmRibbon.ts` | Draws the waving strip: photo frames, sprocket holes, turn and tail |
| `src/components/printer/ribbon.ts` | Shared colours; re-match the red if `INK` or the lighting changes |
| `src/components/printer/paperTexture.ts` | Photos printed on the ribbon and the ink colours |
| `public/models/printer_animation.glb` | Meshopt-compressed model with 4 animation clips |
| `public/images/printer-poster.webp` | Still image for reduced motion, data saver, no WebGL or load failure |
| `public/images/printer-idle.webp` | Lid shut and nothing printed; shown while the 3D loads (poster steps below with `setProgress(0)`) |
| `design/printer/` | Editable `.blend` and the Python generator |

## Changing the photos or colour
Edit `PHOTOS`, `INK` and `DARK` in `paperTexture.ts`, then regenerate the poster.

## Regenerating the poster
Run `pnpm dev`, open the site and paste this in the browser console, then save the download
over `public/images/printer-poster.webp`:

```js
const { createPrinterScene } = await import('/src/components/printer/createPrinterScene.ts')
const box = document.body.appendChild(document.createElement('div'))
box.style.cssText = 'position:fixed;left:0;top:0;width:980px;height:1202px'
const scene = await createPrinterScene(box, () => {})
scene.setProgress(1)
scene.setActive(true)
await new Promise((done) => setTimeout(done, 9000))
const link = Object.assign(document.createElement('a'), { href: scene.snapshot(), download: 'printer-poster.webp' })
link.click()
scene.dispose()
box.remove()
```

## Rebuilding the model
```sh
blender -b -P design/printer/printer_generate.py -- --out /tmp/printer --no-render
npx @gltf-transform/cli@4 optimize /tmp/printer/printer_animation.glb public/models/printer_animation.glb \
  --compress meshopt --texture-compress webp --join false --flatten false \
  --instance false --palette false --simplify false
```
The generator was run with `bpy` 5.3.1. Keep the node and clip names: the scene looks up
`LidOpen`, `PaperFeed`, `PrintCycle` and the materials `Paper_Print` and `Scan_Glass`.

## Clips
`LidOpen`, `LidClose` (1.5 s), `PaperFeed` (4 s), `PrintCycle` (2 s loop). The site closes the lid
by playing `LidOpen` backwards. Units are metres, Y up, front facing +Z.

## Custom ribbon texture
With `flipY = false`, the top of the image is at the printer slot and the bottom is the leading edge.
