import { useEffect, useRef, useState, useCallback } from 'react'

const ASPECT_PRESETS = [
  { id: 'free', label: 'Free', ratio: null },
  { id: '1:1', label: '1:1', ratio: 1 },
  { id: '4:3', label: '4:3', ratio: 4 / 3 },
  { id: '16:9', label: '16:9', ratio: 16 / 9 },
  { id: '4:5', label: '4:5', ratio: 4 / 5 },
]

const FILTER_PRESETS = [
  { id: 'original', label: 'Original', brightness: 100, contrast: 100, saturation: 100 },
  { id: 'warm', label: 'Warm Glow', brightness: 106, contrast: 108, saturation: 122 },
  { id: 'vivid', label: 'Vivid', brightness: 104, contrast: 114, saturation: 132 },
  { id: 'bw', label: 'B&W', brightness: 102, contrast: 116, saturation: 0 },
]

function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max)
}

function ImageCropEditor({ source, onApply, onCancel }) {
  const previewCanvasRef = useRef(null)
  const loadedImageRef = useRef(null)
  const dragStateRef = useRef(null)

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [exporting, setExporting] = useState(false)
  const [imgSize, setImgSize] = useState({ width: 0, height: 0 })

  const [rotation, setRotation] = useState(0)
  const [flipX, setFlipX] = useState(false)
  const [brightness, setBrightness] = useState(100)
  const [contrast, setContrast] = useState(100)
  const [saturation, setSaturation] = useState(100)
  const [aspectId, setAspectId] = useState('free')
  const [crop, setCrop] = useState({ x: 0.05, y: 0.05, w: 0.9, h: 0.9 })

  const transformedDimensions = useCallback(() => {
    const { width, height } = imgSize
    if (!width || !height) return { width: 0, height: 0 }
    if (rotation % 180 === 0) return { width, height }
    return { width: height, height: width }
  }, [imgSize, rotation])

  useEffect(() => {
    let cancelled = false
    let objectUrl = ''

    async function loadSourceImage() {
      setLoading(true)
      setLoadError('')
      try {
        let blobToLoad = source?.blob instanceof Blob ? source.blob : null
        if (!blobToLoad && source?.url) {
          const response = await fetch(source.url)
          if (!response.ok) {
            throw new Error(`Could not load image (${response.status}).`)
          }
          blobToLoad = await response.blob()
        }
        if (!blobToLoad) {
          throw new Error('No image selected to edit.')
        }

        objectUrl = URL.createObjectURL(blobToLoad)
        const img = new Image()
        await new Promise((resolve, reject) => {
          img.onload = resolve
          img.onerror = () => reject(new Error('Unsupported or corrupted image file.'))
          img.src = objectUrl
        })

        if (cancelled) return
        loadedImageRef.current = img
        setImgSize({ width: img.naturalWidth, height: img.naturalHeight })
        setRotation(0)
        setFlipX(false)
        setBrightness(100)
        setContrast(100)
        setSaturation(100)
        setAspectId('free')
        setCrop({ x: 0.05, y: 0.05, w: 0.9, h: 0.9 })
      } catch (err) {
        if (!cancelled) {
          setLoadError(err.message || 'Could not open image in editor. Try uploading the file directly.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadSourceImage()

    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [source])

  const drawTransformedToCanvas = useCallback((canvas, targetW, targetH) => {
    const img = loadedImageRef.current
    if (!img || !canvas) return
    canvas.width = targetW
    canvas.height = targetH
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.save()
    ctx.clearRect(0, 0, targetW, targetH)
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`
    ctx.translate(targetW / 2, targetH / 2)
    ctx.rotate((rotation * Math.PI) / 180)
    if (flipX) ctx.scale(-1, 1)

    const drawW = rotation % 180 === 0 ? targetW : targetH
    const drawH = rotation % 180 === 0 ? targetH : targetW
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH)
    ctx.restore()
  }, [brightness, contrast, saturation, rotation, flipX])

  useEffect(() => {
    const { width, height } = transformedDimensions()
    const canvas = previewCanvasRef.current
    if (!width || !height || !canvas) return

    const maxPreviewW = 540
    const maxPreviewH = 340
    const scale = Math.min(maxPreviewW / width, maxPreviewH / height, 1)
    const previewW = Math.max(120, Math.round(width * scale))
    const previewH = Math.max(120, Math.round(height * scale))

    drawTransformedToCanvas(canvas, previewW, previewH)
  }, [transformedDimensions, drawTransformedToCanvas])

  const getCurrentRatio = useCallback((id = aspectId) => {
    const preset = ASPECT_PRESETS.find((p) => p.id === id)
    return preset ? preset.ratio : null
  }, [aspectId])

  const applyAspectRatio = (nextAspectId) => {
    setAspectId(nextAspectId)
    const ratio = getCurrentRatio(nextAspectId)
    const { width, height } = transformedDimensions()
    if (!ratio || !width || !height) return

    const cx = crop.x + crop.w / 2
    const cy = crop.y + crop.h / 2
    let nextW = crop.w
    let nextH = (nextW * width) / (ratio * height)

    if (nextH > 0.92) {
      nextH = 0.92
      nextW = (nextH * height * ratio) / width
    }
    if (nextW > 0.92) {
      nextW = 0.92
      nextH = (nextW * width) / (ratio * height)
    }

    const nextX = clamp(cx - nextW / 2, 0, 1 - nextW)
    const nextY = clamp(cy - nextH / 2, 0, 1 - nextH)
    setCrop({ x: nextX, y: nextY, w: nextW, h: nextH })
  }

  const startDrag = (mode, e) => {
    e.preventDefault()
    e.stopPropagation()
    const overlay = e.currentTarget.closest('.crop-stage-inner') || e.currentTarget
    const rect = overlay.getBoundingClientRect()
    if (!rect.width || !rect.height) return

    e.currentTarget.setPointerCapture?.(e.pointerId)
    dragStateRef.current = {
      mode,
      startX: e.clientX,
      startY: e.clientY,
      stageW: rect.width,
      stageH: rect.height,
      initialCrop: { ...crop },
    }
  }

  const handlePointerMove = (e) => {
    const drag = dragStateRef.current
    if (!drag) return
    const dx = (e.clientX - drag.startX) / drag.stageW
    const dy = (e.clientY - drag.startY) / drag.stageH
    const init = drag.initialCrop
    const minFrac = 0.08
    const ratio = getCurrentRatio()
    const { width, height } = transformedDimensions()

    if (drag.mode === 'move') {
      setCrop({
        ...init,
        x: clamp(init.x + dx, 0, 1 - init.w),
        y: clamp(init.y + dy, 0, 1 - init.h),
      })
      return
    }

    let left = init.x
    let top = init.y
    let right = init.x + init.w
    let bottom = init.y + init.h

    if (drag.mode.includes('w')) left = clamp(init.x + dx, 0, right - minFrac)
    if (drag.mode.includes('e')) right = clamp(init.x + init.w + dx, left + minFrac, 1)
    if (drag.mode.includes('n')) top = clamp(init.y + dy, 0, bottom - minFrac)
    if (drag.mode.includes('s')) bottom = clamp(init.y + init.h + dy, top + minFrac, 1)

    let nextW = right - left
    let nextH = bottom - top

    if (ratio && width && height) {
      nextH = (nextW * width) / (ratio * height)
      if (drag.mode.includes('n')) {
        top = bottom - nextH
        if (top < 0) {
          top = 0
          nextH = bottom
          nextW = (nextH * height * ratio) / width
          if (drag.mode.includes('w')) left = right - nextW
        }
      } else {
        if (top + nextH > 1) {
          nextH = 1 - top
          nextW = (nextH * height * ratio) / width
          if (drag.mode.includes('w')) left = right - nextW
          else right = left + nextW
        }
      }
      if (left < 0) {
        left = 0
        nextW = right
        nextH = (nextW * width) / (ratio * height)
        if (drag.mode.includes('n')) top = bottom - nextH
      }
      if (left + nextW > 1) {
        nextW = 1 - left
        nextH = (nextW * width) / (ratio * height)
        if (drag.mode.includes('n')) top = bottom - nextH
      }
    }

    setCrop({
      x: clamp(left, 0, 1 - minFrac),
      y: clamp(top, 0, 1 - minFrac),
      w: clamp(nextW, minFrac, 1),
      h: clamp(nextH, minFrac, 1),
    })
  }

  const endDrag = () => {
    dragStateRef.current = null
  }

  const handleRotate = (delta) => {
    setRotation((prev) => (prev + delta + 360) % 360)
    setAspectId('free')
    setCrop({ x: 0.05, y: 0.05, w: 0.9, h: 0.9 })
  }

  const handleReset = () => {
    setRotation(0)
    setFlipX(false)
    setBrightness(100)
    setContrast(100)
    setSaturation(100)
    setAspectId('free')
    setCrop({ x: 0.05, y: 0.05, w: 0.9, h: 0.9 })
  }

  const handleApply = async () => {
    const img = loadedImageRef.current
    const { width, height } = transformedDimensions()
    if (!img || !width || !height) return

    setExporting(true)
    try {
      const workScale = Math.min(1, 2000 / Math.max(width, height))
      const workW = Math.max(1, Math.round(width * workScale))
      const workH = Math.max(1, Math.round(height * workScale))

      const fullCanvas = document.createElement('canvas')
      drawTransformedToCanvas(fullCanvas, workW, workH)

      const sx = Math.round(crop.x * workW)
      const sy = Math.round(crop.y * workH)
      const sw = Math.max(1, Math.round(crop.w * workW))
      const sh = Math.max(1, Math.round(crop.h * workH))

      const outScale = Math.min(1, 1400 / Math.max(sw, sh))
      const outW = Math.max(1, Math.round(sw * outScale))
      const outH = Math.max(1, Math.round(sh * outScale))

      const outCanvas = document.createElement('canvas')
      outCanvas.width = outW
      outCanvas.height = outH
      const outCtx = outCanvas.getContext('2d')
      outCtx.drawImage(fullCanvas, sx, sy, sw, sh, 0, 0, outW, outH)

      const exportBlob = await new Promise((resolve) => {
        outCanvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob)
              return
            }
            outCanvas.toBlob(resolve, 'image/jpeg', 0.9)
          },
          'image/webp',
          0.9
        )
      })

      if (!exportBlob) {
        throw new Error('Failed to export cropped image.')
      }

      const previewUrl = URL.createObjectURL(exportBlob)
      const baseName = (source?.fileName || 'review-image').replace(/\.[^.]+$/, '')
      const ext = exportBlob.type === 'image/webp' ? 'webp' : 'jpg'
      onApply({
        blob: exportBlob,
        previewUrl,
        width: outW,
        height: outH,
        fileName: `${baseName}-edited.${ext}`,
      })
    } catch (err) {
      setLoadError(err.message || 'Could not apply crop.')
    } finally {
      setExporting(false)
    }
  }

  const dims = transformedDimensions()
  const cropPxW = Math.round(crop.w * dims.width)
  const cropPxH = Math.round(crop.h * dims.height)

  return (
    <div className="crop-editor-panel">
      <div className="crop-editor-head">
        <div>
          <strong>Edit & Crop Image</strong>
          {dims.width > 0 && (
            <span className="crop-dims">Output: {cropPxW} × {cropPxH} px</span>
          )}
        </div>
        <button type="button" className="smallbtn" onClick={handleReset}>
          Reset Edits
        </button>
      </div>

      {loading && <div className="crop-status">Loading image editor…</div>}
      {loadError && <div className="field-error-banner">{loadError}</div>}

      {!loading && !loadError && (
        <>
          <div className="crop-stage" onPointerMove={handlePointerMove} onPointerUp={endDrag} onPointerCancel={endDrag}>
            <div className="crop-stage-inner">
              <canvas ref={previewCanvasRef} className="crop-canvas" />
              <div
                className="crop-selection"
                style={{
                  left: `${crop.x * 100}%`,
                  top: `${crop.y * 100}%`,
                  width: `${crop.w * 100}%`,
                  height: `${crop.h * 100}%`,
                }}
                onPointerDown={(e) => startDrag('move', e)}
              >
                <span className="crop-grid-line h1" />
                <span className="crop-grid-line h2" />
                <span className="crop-grid-line v1" />
                <span className="crop-grid-line v2" />
                <button type="button" aria-label="Resize top left" className="crop-handle nw" onPointerDown={(e) => startDrag('nw', e)} />
                <button type="button" aria-label="Resize top right" className="crop-handle ne" onPointerDown={(e) => startDrag('ne', e)} />
                <button type="button" aria-label="Resize bottom left" className="crop-handle sw" onPointerDown={(e) => startDrag('sw', e)} />
                <button type="button" aria-label="Resize bottom right" className="crop-handle se" onPointerDown={(e) => startDrag('se', e)} />
              </div>
            </div>
          </div>

          <div className="crop-controls">
            <div className="crop-control-row">
              <span className="crop-label">Aspect Ratio</span>
              <div className="crop-pills">
                {ASPECT_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={`crop-pill ${aspectId === preset.id ? 'active' : ''}`}
                    onClick={() => applyAspectRatio(preset.id)}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="crop-control-row">
              <span className="crop-label">Transform</span>
              <div className="crop-pills">
                <button type="button" className="crop-pill" onClick={() => handleRotate(-90)}>↺ Rotate -90°</button>
                <button type="button" className="crop-pill" onClick={() => handleRotate(90)}>↻ Rotate +90°</button>
                <button type="button" className={`crop-pill ${flipX ? 'active' : ''}`} onClick={() => setFlipX((v) => !v)}>⇄ Flip</button>
              </div>
            </div>

            <div className="crop-control-row">
              <span className="crop-label">Filters</span>
              <div className="crop-pills">
                {FILTER_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={`crop-pill ${
                      brightness === preset.brightness &&
                      contrast === preset.contrast &&
                      saturation === preset.saturation
                        ? 'active'
                        : ''
                    }`}
                    onClick={() => {
                      setBrightness(preset.brightness)
                      setContrast(preset.contrast)
                      setSaturation(preset.saturation)
                    }}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="crop-sliders">
              <label>
                <span>Brightness ({brightness}%)</span>
                <input type="range" min="50" max="150" value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} />
              </label>
              <label>
                <span>Contrast ({contrast}%)</span>
                <input type="range" min="50" max="150" value={contrast} onChange={(e) => setContrast(Number(e.target.value))} />
              </label>
              <label>
                <span>Saturation ({saturation}%)</span>
                <input type="range" min="0" max="180" value={saturation} onChange={(e) => setSaturation(Number(e.target.value))} />
              </label>
            </div>
          </div>

          <div className="crop-actions">
            <button type="button" className="btn soft" onClick={onCancel}>
              Cancel Editor
            </button>
            <button type="button" className="btn primary" onClick={handleApply} disabled={exporting}>
              {exporting ? 'Applying…' : 'Apply Crop & Edits'}
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default ImageCropEditor
