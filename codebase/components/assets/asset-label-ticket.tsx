"use client"

import { endpoints } from "@/lib/api/endpoints"
import { getGovAmsLogoUrl, GOVAMS_LOGO_ALT, GOVAMS_LOGO_SRC } from "@/lib/brand"
import { cn } from "@/lib/utils"
import type { AssetWithRelationsDto } from "@/lib/validators/assets"

export type LabelDimensions = {
  widthMm: number
  heightMm: number
}

export const DEFAULT_LABEL_DIMENSIONS: LabelDimensions = {
  widthMm: 80,
  heightMm: 50,
}

export const HORIZONTAL_LABEL_DIMENSIONS: LabelDimensions = {
  widthMm: 80,
  heightMm: 50,
}

export const PORTRAIT_LABEL_DIMENSIONS: LabelDimensions = {
  widthMm: 50,
  heightMm: 80,
}

const MM_TO_PX = 4.25

const TAMPER_TEXT = Array.from({ length: 12 }, () => "GOVAMS · PROPERTY")
const BRAND_PRIMARY = "#1d8044"
const INK = "#14213D"
const INK_SOFT = "#2A3655"
const MUTED = "#6B6A62"
const BORDER = "#e4e2da"
const DANGER = "#AA3E32"

export type ResolvedLabelDimensions = LabelDimensions & {
  widthPx: number
  heightPx: number
  portrait: boolean
  scale: number
  caption: string
}

export function resolveLabelDimensions(
  dimensions: LabelDimensions
): ResolvedLabelDimensions {
  const widthMm = clampDimension(dimensions.widthMm)
  const heightMm = clampDimension(dimensions.heightMm)
  const portrait = heightMm > widthMm
  const refW = portrait ? 50 : 80
  const refH = portrait ? 80 : 50
  const scale = Math.min(widthMm / refW, heightMm / refH)

  return {
    widthMm,
    heightMm,
    widthPx: Math.round(widthMm * MM_TO_PX),
    heightPx: Math.round(heightMm * MM_TO_PX),
    portrait,
    scale,
    caption: `${widthMm} × ${heightMm} mm`,
  }
}

export function clampDimension(value: number) {
  if (!Number.isFinite(value)) return 10
  return Math.min(300, Math.max(10, Math.round(value)))
}

type ScaledLabelStyles = {
  dims: ResolvedLabelDimensions
  portrait: boolean
  pad: string
  logo: number
  gov: number
  dept: number
  qr: number
  k: number
  tag: number
  cat: number
  serial: number
  warn: number
  contact: number
  footMt: number
  footPt: number
  midGap?: number
  midMt?: number
}

function labelStyles(dims: ResolvedLabelDimensions): ScaledLabelStyles {
  const s = dims.scale

  if (dims.portrait) {
    return {
      dims,
      portrait: true,
      pad: `${12 * s}px ${14 * s}px ${10 * s}px`,
      logo: 24 * s,
      gov: 8.5 * s,
      dept: 7.5 * s,
      qr: 96 * s,
      k: 7 * s,
      tag: 16 * s,
      cat: 10 * s,
      serial: 8.5 * s,
      warn: 7 * s,
      contact: 7 * s,
      footMt: 8 * s,
      footPt: 6 * s,
    }
  }

  return {
    dims,
    portrait: false,
    pad: `${14 * s}px ${16 * s}px ${12 * s}px`,
    logo: 24 * s,
    gov: 8.5 * s,
    dept: 7.5 * s,
    qr: 78 * s,
    k: 7 * s,
    tag: 19 * s,
    cat: 11 * s,
    serial: 9 * s,
    warn: 7.3 * s,
    contact: 7 * s,
    midGap: 14 * s,
    midMt: 10 * s,
    footMt: 9 * s,
    footPt: 7 * s,
  }
}

type AssetLabelArtworkProps = {
  asset: AssetWithRelationsDto
  dimensions?: LabelDimensions
  id?: string
  className?: string
}

export function AssetLabelArtwork({
  asset,
  dimensions = DEFAULT_LABEL_DIMENSIONS,
  id,
  className,
}: AssetLabelArtworkProps) {
  const dims = resolveLabelDimensions(dimensions)
  const styles = labelStyles(dims)
  const categoryLine = buildCategoryLine(asset) || asset.name
  const qrSrc = `/api/${endpoints.assets.qr(asset.id)}`

  if (dims.portrait) {
    return (
      <PortraitLabel
        id={id}
        className={className}
        styles={styles}
        qrSrc={qrSrc}
        assetTag={asset.assetTag}
        serialNumber={asset.serialNumber ?? "—"}
        categoryLine={categoryLine}
      />
    )
  }

  return (
    <LandscapeLabel
      id={id}
      className={className}
      styles={styles}
      qrSrc={qrSrc}
      assetTag={asset.assetTag}
      serialNumber={asset.serialNumber ?? "—"}
      categoryLine={categoryLine}
    />
  )
}

/** @deprecated Use AssetLabelArtwork */
export const AssetLabelTicket = AssetLabelArtwork

function TamperBackground({ scale }: { scale: number }) {
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "repeating-linear-gradient(-35deg, rgba(29,128,68,0.04) 0px, rgba(29,128,68,0.04) 1px, transparent 1px, transparent 46px)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 grid rotate-[-35deg] scale-150 grid-cols-4 grid-rows-3"
      >
        {TAMPER_TEXT.map((text, index) => (
          <span
            key={index}
            className="self-center justify-self-center font-mono tracking-widest whitespace-nowrap"
            style={{
              color: "rgba(29,128,68,0.12)",
              fontSize: 7 * scale,
            }}
          >
            {text}
          </span>
        ))}
      </div>
    </>
  )
}

function LabelHeader({ styles }: { styles: ScaledLabelStyles }) {
  return (
    <div className="relative z-[1] flex items-center gap-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={GOVAMS_LOGO_SRC}
        alt={GOVAMS_LOGO_ALT}
        className="shrink-0 rounded-full object-contain"
        style={{ width: styles.logo, height: styles.logo }}
      />
      <div className="min-w-0 leading-tight">
        <p
          className="font-semibold tracking-wide uppercase"
          style={{
            color: BRAND_PRIMARY,
            fontSize: styles.gov,
          }}
        >
          GovAMS
        </p>
        <p
          className="tracking-wide"
          style={{
            color: MUTED,
            fontSize: styles.dept,
          }}
        >
          Asset Registry · KATDICT
        </p>
      </div>
    </div>
  )
}

function LabelFooter({ styles }: { styles: ScaledLabelStyles }) {
  return (
    <div
      className="relative z-[1] border-t border-dashed"
      style={{
        borderColor: BORDER,
        marginTop: styles.footMt,
        paddingTop: styles.footPt,
      }}
    >
      <p
        className="font-semibold tracking-wide uppercase"
        style={{
          color: DANGER,
          fontSize: styles.warn,
          marginBottom: 2 * styles.dims.scale,
        }}
      >
        Government property — unauthorized removal is an offense
      </p>
      <p style={{ color: MUTED, fontSize: styles.contact }}>
        Scan QR to open this asset in GovAMS
      </p>
    </div>
  )
}

function LandscapeLabel({
  id,
  className,
  styles,
  qrSrc,
  assetTag,
  serialNumber,
  categoryLine,
}: {
  id?: string
  className?: string
  styles: ScaledLabelStyles
  qrSrc: string
  assetTag: string
  serialNumber: string
  categoryLine: string
}) {
  const { dims } = styles

  return (
    <div
      id={id}
      className={cn("relative flex flex-col overflow-hidden rounded-sm shadow-md", className)}
      style={{
        width: dims.widthPx,
        height: dims.heightPx,
        padding: styles.pad,
        background: "#ffffff",
        border: `1px solid ${BORDER}`,
      }}
    >
      <TamperBackground scale={dims.scale} />
      <LabelHeader styles={styles} />
      <div
        className="relative z-[1] flex flex-1 items-center"
        style={{
          gap: styles.midGap,
          marginTop: styles.midMt,
        }}
      >
        <div
          className="shrink-0 rounded-sm bg-white p-1"
          style={{
            width: styles.qr,
            height: styles.qr,
            border: `1px solid ${BORDER}`,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qrSrc} alt="" className="size-full object-contain" />
        </div>
        <div className="min-w-0">
          <p
            className="tracking-widest uppercase"
            style={{ color: MUTED, fontSize: styles.k, marginBottom: 2 * dims.scale }}
          >
            Asset tag
          </p>
          <p
            className="font-mono leading-none font-semibold"
            style={{
              color: INK,
              fontSize: styles.tag,
              marginBottom: 8 * dims.scale,
            }}
          >
            {assetTag}
          </p>
          <p
            className="font-medium"
            style={{
              color: INK_SOFT,
              fontSize: styles.cat,
              marginBottom: 1 * dims.scale,
            }}
          >
            {categoryLine}
          </p>
          <p
            className="font-mono"
            style={{ color: MUTED, fontSize: styles.serial }}
          >
            S/N {serialNumber}
          </p>
        </div>
      </div>
      <LabelFooter styles={styles} />
    </div>
  )
}

function PortraitLabel({
  id,
  className,
  styles,
  qrSrc,
  assetTag,
  serialNumber,
  categoryLine,
}: {
  id?: string
  className?: string
  styles: ScaledLabelStyles
  qrSrc: string
  assetTag: string
  serialNumber: string
  categoryLine: string
}) {
  const { dims } = styles

  return (
    <div
      id={id}
      className={cn("relative flex flex-col overflow-hidden rounded-sm shadow-md", className)}
      style={{
        width: dims.widthPx,
        height: dims.heightPx,
        padding: styles.pad,
        background: "#ffffff",
        border: `1px solid ${BORDER}`,
      }}
    >
      <TamperBackground scale={dims.scale} />
      <LabelHeader styles={styles} />
      <div
        className="relative z-[1] flex flex-1 flex-col items-center justify-center text-center"
        style={{ padding: `${10 * dims.scale}px 0` }}
      >
        <div
          className="rounded-sm bg-white p-1.5"
          style={{
            width: styles.qr,
            height: styles.qr,
            marginBottom: 12 * dims.scale,
            border: `1px solid ${BORDER}`,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qrSrc} alt="" className="size-full object-contain" />
        </div>
        <p
          className="tracking-widest uppercase"
          style={{
            color: MUTED,
            fontSize: styles.k,
            marginBottom: 4 * dims.scale,
          }}
        >
          Asset tag
        </p>
        <p
          className="font-mono leading-none font-semibold"
          style={{
            color: INK,
            fontSize: styles.tag,
            marginBottom: 6 * dims.scale,
          }}
        >
          {assetTag}
        </p>
        <p
          className="font-medium"
          style={{
            color: INK_SOFT,
            fontSize: styles.cat,
            marginBottom: 2 * dims.scale,
          }}
        >
          {categoryLine}
        </p>
        <p className="font-mono" style={{ color: MUTED, fontSize: styles.serial }}>
          S/N {serialNumber}
        </p>
      </div>
      <LabelFooter styles={styles} />
    </div>
  )
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
}

function buildCategoryLine(asset: AssetWithRelationsDto) {
  return [asset.categoryName, asset.departmentName].filter(Boolean).join(" · ")
}

function buildLabelHeaderHtml(s: ScaledLabelStyles, logoUrl: string) {
  return `<div class="label-top">
      <img class="label-logo" src="${logoUrl}" alt="" style="width:${s.logo}px;height:${s.logo}px" />
      <div class="label-top-text">
        <div class="gov" style="font-size:${s.gov}px">GovAMS</div>
        <div class="dept" style="font-size:${s.dept}px">Asset Registry · KATDICT</div>
      </div>
    </div>`
}

function buildLabelFooterHtml(s: ScaledLabelStyles) {
  return `<div class="label-foot" style="margin-top:${s.footMt}px;padding-top:${s.footPt}px">
      <div class="warn" style="font-size:${s.warn}px">GOVERNMENT PROPERTY — UNAUTHORIZED REMOVAL IS AN OFFENSE</div>
      <div class="contact" style="font-size:${s.contact}px">Scan QR to open this asset in GovAMS</div>
    </div>`
}

export function buildAssetLabelHtml(
  asset: AssetWithRelationsDto,
  dimensions: LabelDimensions = DEFAULT_LABEL_DIMENSIONS
) {
  const dims = resolveLabelDimensions(dimensions)
  const s = labelStyles(dims)
  const qrSrc = `/api/${endpoints.assets.qr(asset.id)}`
  const logoUrl = getGovAmsLogoUrl()
  const categoryLine = buildCategoryLine(asset) || asset.name
  const serialNumber = asset.serialNumber ?? "—"
  const tamperFont = 7 * dims.scale
  const tamperSpans = TAMPER_TEXT.map(
    (text) => `<span style="font-size:${tamperFont}px">${escapeHtml(text)}</span>`
  ).join("")

  if (s.portrait) {
    return `<div class="label label-portrait" style="width:${dims.widthPx}px;height:${dims.heightPx}px;padding:${s.pad}">
    <div class="tamper-weave"></div>
    <div class="tamper-text">${tamperSpans}</div>
    ${buildLabelHeaderHtml(s, logoUrl)}
    <div class="label-mid-portrait">
      <div class="label-qr" style="width:${s.qr}px;height:${s.qr}px">
        <img src="${qrSrc}" alt="" style="width:100%;height:100%;object-fit:contain" />
      </div>
      <div class="label-id-block label-id-block-portrait">
        <div class="k" style="font-size:${s.k}px">Asset tag</div>
        <div class="tag" style="font-size:${s.tag}px">${escapeHtml(asset.assetTag)}</div>
        <div class="cat" style="font-size:${s.cat}px">${escapeHtml(categoryLine)}</div>
        <div class="serial" style="font-size:${s.serial}px">S/N ${escapeHtml(serialNumber)}</div>
      </div>
    </div>
    ${buildLabelFooterHtml(s)}
  </div>`
  }

  return `<div class="label" style="width:${dims.widthPx}px;height:${dims.heightPx}px;padding:${s.pad}">
    <div class="tamper-weave"></div>
    <div class="tamper-text">${tamperSpans}</div>
    ${buildLabelHeaderHtml(s, logoUrl)}
    <div class="label-mid" style="gap:${s.midGap}px;margin-top:${s.midMt}px">
      <div class="label-qr" style="width:${s.qr}px;height:${s.qr}px">
        <img src="${qrSrc}" alt="" style="width:100%;height:100%;object-fit:contain" />
      </div>
      <div class="label-id-block">
        <div class="k" style="font-size:${s.k}px">Asset tag</div>
        <div class="tag" style="font-size:${s.tag}px">${escapeHtml(asset.assetTag)}</div>
        <div class="cat" style="font-size:${s.cat}px">${escapeHtml(categoryLine)}</div>
        <div class="serial" style="font-size:${s.serial}px">S/N ${escapeHtml(serialNumber)}</div>
      </div>
    </div>
    ${buildLabelFooterHtml(s)}
  </div>`
}

function labelCss() {
  return `
    * { box-sizing: border-box; margin: 0; }
    body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: ${INK}; }
    .label {
      position: relative;
      background: #ffffff;
      border: 1px solid ${BORDER};
      border-radius: 3px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .tamper-weave {
      position: absolute; inset: 0;
      background-image: repeating-linear-gradient(
        -35deg,
        rgba(29,128,68,0.04) 0px,
        rgba(29,128,68,0.04) 1px,
        transparent 1px,
        transparent 46px
      );
      pointer-events: none;
    }
    .tamper-text {
      position: absolute; inset: 0;
      display: grid; grid-template-columns: repeat(4,1fr); grid-template-rows: repeat(3,1fr);
      transform: rotate(-35deg) scale(1.5);
      pointer-events: none;
    }
    .tamper-text span {
      font-family: monospace; letter-spacing: 0.08em;
      color: rgba(29,128,68,0.12); white-space: nowrap; align-self: center; justify-self: center;
    }
    .label-top { display: flex; align-items: center; gap: 8px; position: relative; z-index: 1; }
    .label-logo { border-radius: 50%; object-fit: contain; flex-shrink: 0; display: block; }
    .label-top-text { line-height: 1.2; }
    .gov { font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: ${BRAND_PRIMARY}; }
    .dept { color: ${MUTED}; letter-spacing: 0.03em; }
    .label-mid { flex: 1; display: flex; align-items: center; position: relative; z-index: 1; }
    .label-mid-portrait {
      flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
      text-align: center; position: relative; z-index: 1; padding: 10px 0;
    }
    .label-qr { flex-shrink: 0; background: #fff; border: 1px solid ${BORDER}; border-radius: 2px; padding: 4px; margin-bottom: 10px; }
    .label-id-block { min-width: 0; }
    .label-id-block-portrait { text-align: center; }
    .k { text-transform: uppercase; letter-spacing: 0.08em; color: ${MUTED}; margin-bottom: 2px; }
    .tag { font-family: monospace; font-weight: 600; color: ${INK}; letter-spacing: 0.01em; line-height: 1.1; margin-bottom: 6px; }
    .cat { font-weight: 500; color: ${INK_SOFT}; margin-bottom: 1px; }
    .serial { font-family: monospace; color: ${MUTED}; }
    .label-foot { border-top: 1px dashed ${BORDER}; position: relative; z-index: 1; }
    .warn { font-weight: 600; color: ${DANGER}; letter-spacing: 0.02em; margin-bottom: 2px; text-transform: uppercase; }
    .contact { color: ${MUTED}; letter-spacing: 0.01em; }
  `
}

function buildAssetLabelExportHtml(
  asset: AssetWithRelationsDto,
  dimensions: LabelDimensions
) {
  const dims = resolveLabelDimensions(dimensions)

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(asset.assetTag)} label</title>
    <style>
      body { margin: 0; background: #ffffff; }
      ${labelCss()}
    </style>
  </head>
  <body>${buildAssetLabelHtml(asset, dimensions)}</body>
</html>`
}

async function waitForImages(root: ParentNode) {
  const images = Array.from(root.querySelectorAll("img"))
  await Promise.all(
    images.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete) {
            resolve()
            return
          }
          img.onload = () => resolve()
          img.onerror = () => resolve()
        })
    )
  )
}

async function mountLabelInIframe(
  asset: AssetWithRelationsDto,
  dimensions: LabelDimensions
) {
  const dims = resolveLabelDimensions(dimensions)
  const iframe = document.createElement("iframe")
  iframe.setAttribute("aria-hidden", "true")
  iframe.style.position = "fixed"
  iframe.style.left = "-9999px"
  iframe.style.top = "0"
  iframe.style.width = `${dims.widthPx}px`
  iframe.style.height = `${dims.heightPx}px`
  iframe.style.border = "0"
  document.body.appendChild(iframe)

  const doc = iframe.contentDocument
  if (!doc) {
    document.body.removeChild(iframe)
    throw new Error("Could not create label preview frame")
  }

  doc.open()
  doc.write(buildAssetLabelExportHtml(asset, dimensions))
  doc.close()

  await waitForImages(doc.body)

  const label = doc.body.querySelector(".label") as HTMLElement | null
  if (!label) {
    document.body.removeChild(iframe)
    throw new Error("Could not render label")
  }

  return { iframe, label, dims }
}

export async function downloadAssetLabelPdf(
  asset: AssetWithRelationsDto,
  options?: { dimensions?: LabelDimensions }
) {
  const dimensions = options?.dimensions ?? DEFAULT_LABEL_DIMENSIONS
  const { iframe, label, dims } = await mountLabelInIframe(asset, dimensions)

  try {
    const html2canvas = (await import("html2canvas")).default
    const { jsPDF } = await import("jspdf")

    const canvas = await html2canvas(label, {
      scale: 4,
      backgroundColor: "#ffffff",
      useCORS: true,
      logging: false,
      width: dims.widthPx,
      height: dims.heightPx,
      windowWidth: dims.widthPx,
      windowHeight: dims.heightPx,
    })
    const imgData = canvas.toDataURL("image/png")

    const pdf = new jsPDF({
      orientation: dims.widthMm >= dims.heightMm ? "landscape" : "portrait",
      unit: "mm",
      format: [dims.widthMm, dims.heightMm],
    })

    pdf.addImage(imgData, "PNG", 0, 0, dims.widthMm, dims.heightMm)
    pdf.save(`${asset.assetTag}-label.pdf`)
  } finally {
    document.body.removeChild(iframe)
  }
}
