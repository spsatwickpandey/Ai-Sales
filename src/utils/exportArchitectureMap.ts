import { Node } from '@xyflow/react'
import { ArchEdgeDetail, ArchNodeDetail } from '../types/learning'

const NODE_W = 230
const NODE_H = 84

const LAYER_COLORS: Record<
  ArchNodeDetail['layer'],
  { border: string; badgeBg: string; badgeText: string }
> = {
  client: { border: '#64748b', badgeBg: '#334155', badgeText: '#e2e8f0' },
  frontend: { border: '#0ea5e9', badgeBg: '#0c4a6e', badgeText: '#7dd3fc' },
  api: { border: '#3b82f6', badgeBg: '#1e3a8a', badgeText: '#93c5fd' },
  service: { border: '#6366f1', badgeBg: '#312e81', badgeText: '#a5b4fc' },
  orchestration: { border: '#22d3ee', badgeBg: '#164e63', badgeText: '#67e8f9' },
  agent: { border: '#10b981', badgeBg: '#064e3b', badgeText: '#6ee7b7' },
  tool: { border: '#f59e0b', badgeBg: '#78350f', badgeText: '#fcd34d' },
  data: { border: '#a855f7', badgeBg: '#581c87', badgeText: '#d8b4fe' },
  llm: { border: '#ec4899', badgeBg: '#831843', badgeText: '#f9a8d4' },
  observability: { border: '#14b8a6', badgeBg: '#134e4a', badgeText: '#5eead4' },
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function getHandlePoint(
  x: number,
  y: number,
  handleId?: string,
  fallbackSide: 'left' | 'right' = 'right'
): { px: number; py: number; dir: 'left' | 'right' | 'top' | 'bottom' } {
  const side = handleId?.split('-')[1] || fallbackSide
  if (side === 'left') return { px: x, py: y + NODE_H / 2, dir: 'left' }
  if (side === 'right') return { px: x + NODE_W, py: y + NODE_H / 2, dir: 'right' }
  if (side === 'top') return { px: x + NODE_W / 2, py: y, dir: 'top' }
  return { px: x + NODE_W / 2, py: y + NODE_H, dir: 'bottom' }
}

function buildOrthogonalPath(
  sx: number,
  sy: number,
  sDir: string,
  tx: number,
  ty: number,
  tDir: string
): { d: string; labelX: number; labelY: number } {
  const stub = 34
  const p1x = sDir === 'right' ? sx + stub : sDir === 'left' ? sx - stub : sx
  const p1y = sDir === 'bottom' ? sy + stub : sDir === 'top' ? sy - stub : sy
  const p2x = tDir === 'right' ? tx + stub : tDir === 'left' ? tx - stub : tx
  const p2y = tDir === 'bottom' ? ty + stub : tDir === 'top' ? ty - stub : ty

  // If both handles exit/enter top (e.g. top arch connections to sqlite_db), route cleanly above both
  if (sDir === 'top' && tDir === 'top') {
    const archY = Math.min(p1y, p2y) - 65
    const d = `M ${sx} ${sy} L ${sx} ${archY} L ${tx} ${archY} L ${tx} ${ty}`
    return { d, labelX: (sx + tx) / 2, labelY: archY }
  }

  // Straight horizontal or vertical alignment
  if (sDir === 'right' && tDir === 'left' && tx > sx) {
    const midX = (sx + tx) / 2
    const d = `M ${sx} ${sy} L ${midX} ${sy} L ${midX} ${ty} L ${tx} ${ty}`
    return { d, labelX: midX, labelY: (sy + ty) / 2 }
  }

  if (sDir === 'bottom' && tDir === 'top' && ty > sy) {
    const midY = (sy + ty) / 2
    const d = `M ${sx} ${sy} L ${sx} ${midY} L ${tx} ${midY} L ${tx} ${ty}`
    return { d, labelX: (sx + tx) / 2, labelY: midY }
  }

  if (sDir === 'top' && tDir === 'bottom' && sy > ty) {
    const midY = (sy + ty) / 2
    const d = `M ${sx} ${sy} L ${sx} ${midY} L ${tx} ${midY} L ${tx} ${ty}`
    return { d, labelX: (sx + tx) / 2, labelY: midY }
  }

  // General clean orthogonal step
  if (sDir === 'bottom' && tDir === 'left') {
    const d = `M ${sx} ${sy} L ${sx} ${ty} L ${tx} ${ty}`
    return { d, labelX: (sx + tx) / 2, labelY: ty }
  }

  if (sDir === 'right' && tDir === 'top') {
    const d = `M ${sx} ${sy} L ${tx} ${sy} L ${tx} ${ty}`
    return { d, labelX: (sx + tx) / 2, labelY: sy }
  }

  if (sDir === 'bottom' && tDir === 'right') {
    const d = `M ${sx} ${sy} L ${sx} ${ty} L ${tx} ${ty}`
    return { d, labelX: (sx + tx) / 2, labelY: ty }
  }

  const midX = (p1x + p2x) / 2
  const d = `M ${sx} ${sy} L ${p1x} ${p1y} L ${midX} ${p1y} L ${midX} ${p2y} L ${p2x} ${p2y} L ${tx} ${ty}`
  return { d, labelX: midX, labelY: (p1y + p2y) / 2 }
}

export function generateArchitectureSvg(
  nodes: Node[],
  edges: ArchEdgeDetail[],
  theme: 'dark' | 'light' = 'dark'
): { svg: string; width: number; height: number } {
  const posMap = new Map<string, { x: number; y: number; detail: ArchNodeDetail }>()
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity

  for (const n of nodes) {
    const detail = n.data.detail as ArchNodeDetail
    posMap.set(n.id, { x: n.position.x, y: n.position.y, detail })
    minX = Math.min(minX, n.position.x)
    minY = Math.min(minY, n.position.y)
    maxX = Math.max(maxX, n.position.x + NODE_W)
    maxY = Math.max(maxY, n.position.y + NODE_H)
  }

  // Extra top/bottom padding so top arch edges & bottom nodes have plenty of room
  const padX = 80
  const padTop = 140
  const padBottom = 90
  const offsetX = -minX + padX
  const offsetY = -minY + padTop
  const width = Math.round(maxX - minX + padX * 2)
  const height = Math.round(maxY - minY + padTop + padBottom)

  const isDark = theme === 'dark'
  const bg = isDark ? '#060b16' : '#ffffff'
  const titleColor = isDark ? '#f8fafc' : '#0f172a'
  const subTitleColor = isDark ? '#94a3b8' : '#475569'
  const cardBg = isDark ? '#0b1324' : '#f8fafc'
  const edgeStroke = isDark ? '#64748b' : '#475569'
  const labelBg = isDark ? '#060b16' : '#ffffff'
  const labelText = isDark ? '#cbd5e1' : '#1e293b'

  const edgeSvgs: string[] = []
  const labelSvgs: string[] = []

  for (const e of edges) {
    const s = posMap.get(e.source)
    const t = posMap.get(e.target)
    if (!s || !t) continue

    const sp = getHandlePoint(s.x + offsetX, s.y + offsetY, e.sourceHandle, 'right')
    const tp = getHandlePoint(t.x + offsetX, t.y + offsetY, e.targetHandle, 'left')
    const { d, labelX, labelY } = buildOrthogonalPath(
      sp.px,
      sp.py,
      sp.dir,
      tp.px,
      tp.py,
      tp.dir
    )

    const isSupervisorEdge = e.source === 'supervisor'
    const strokeColor = isSupervisorEdge ? (isDark ? '#38bdf8' : '#0284c7') : edgeStroke
    const strokeW = isSupervisorEdge ? 2.2 : 1.6

    edgeSvgs.push(
      `<path d="${d}" fill="none" stroke="${strokeColor}" stroke-width="${strokeW}" stroke-linejoin="round" marker-end="url(#arrow-${
        isSupervisorEdge ? 'hi' : 'std'
      })" />`
    )

    const labelStr = escapeXml(e.label)
    const pillW = Math.max(54, e.label.length * 6.4 + 14)
    labelSvgs.push(
      `<g transform="translate(${labelX.toFixed(1)}, ${labelY.toFixed(1)})">
        <rect x="${(-pillW / 2).toFixed(1)}" y="-10" width="${pillW.toFixed(
        1
      )}" height="20" rx="4" fill="${labelBg}" fill-opacity="0.94" stroke="${strokeColor}" stroke-opacity="0.4" stroke-width="0.8" />
        <text x="0" y="3.5" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="10.5" font-weight="600" fill="${
          isSupervisorEdge ? (isDark ? '#67e8f9' : '#0369a1') : labelText
        }">${labelStr}</text>
      </g>`
    )
  }

  const nodeSvgs: string[] = []
  for (const [, item] of posMap) {
    const x = item.x + offsetX
    const y = item.y + offsetY
    const d = item.detail
    const col = LAYER_COLORS[d.layer]
    const badgeW = Math.max(46, d.layer.length * 6.6 + 14)

    nodeSvgs.push(
      `<g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)})">
        <rect x="0" y="0" width="${NODE_W}" height="${NODE_H}" rx="12" fill="${cardBg}" stroke="${
        col.border
      }" stroke-width="2" />
        <rect x="14" y="11" width="${badgeW}" height="17" rx="4" fill="${col.badgeBg}" />
        <text x="${14 + badgeW / 2}" y="22.5" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="9" font-weight="700" fill="${
        col.badgeText
      }">${escapeXml(d.layer.toUpperCase())}</text>
        <text x="14" y="47" font-family="Inter, -apple-system, sans-serif" font-size="13" font-weight="700" fill="${titleColor}">${escapeXml(
        d.label
      )}</text>
        <text x="14" y="66" font-family="JetBrains Mono, monospace" font-size="10" fill="${subTitleColor}">${escapeXml(
        d.subtitle.length > 30 ? d.subtitle.slice(0, 29) + '…' : d.subtitle
      )}</text>
      </g>`
    )
  }

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <marker id="arrow-std" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${edgeStroke}" />
    </marker>
    <marker id="arrow-hi" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${isDark ? '#38bdf8' : '#0284c7'}" />
    </marker>
  </defs>
  <rect width="100%" height="100%" fill="${bg}" />
  <text x="36" y="40" font-family="Inter, -apple-system, sans-serif" font-size="20" font-weight="800" fill="${titleColor}">AI-Powered Sales Insights Assistant — System Architecture</text>
  <text x="36" y="62" font-family="Inter, -apple-system, sans-serif" font-size="12" fill="${subTitleColor}">BharatCommerce India | Streamlit → FastAPI → Services → LangGraph Supervisor → Agents → Tools → SQLite / FAISS / GPT-5</text>
  ${edgeSvgs.join('\n  ')}
  ${labelSvgs.join('\n  ')}
  ${nodeSvgs.join('\n  ')}
</svg>`

  return { svg, width, height }
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function downloadArchitectureSvg(
  nodes: Node[],
  edges: ArchEdgeDetail[],
  theme: 'dark' | 'light'
): void {
  const { svg } = generateArchitectureSvg(nodes, edges, theme)
  triggerDownload(
    new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }),
    `sales-assistant-architecture-${theme}.svg`
  )
}

export function downloadArchitecturePng(
  nodes: Node[],
  edges: ArchEdgeDetail[],
  theme: 'dark' | 'light'
): void {
  const { svg, width, height } = generateArchitectureSvg(nodes, edges, theme)
  const scale = 2 // crisp 2x HD export for PowerPoint slides
  const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(svgBlob)
  const img = new Image()
  img.onload = () => {
    const canvas = document.createElement('canvas')
    canvas.width = width * scale
    canvas.height = height * scale
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.scale(scale, scale)
      ctx.drawImage(img, 0, 0)
      canvas.toBlob((pngBlob) => {
        if (pngBlob) {
          triggerDownload(pngBlob, `sales-assistant-architecture-${theme}-hd.png`)
        }
        URL.revokeObjectURL(url)
      }, 'image/png')
    } else {
      URL.revokeObjectURL(url)
    }
  }
  img.src = url
}

export function downloadStandaloneInteractiveHtml(
  nodes: Node[],
  edges: ArchEdgeDetail[]
): void {
  const serializedNodes = nodes.map((n) => {
    const d = n.data.detail as ArchNodeDetail
    return {
      id: n.id,
      x: Math.round(n.position.x),
      y: Math.round(n.position.y),
      label: d.label,
      subtitle: d.subtitle,
      layer: d.layer,
      filePath: d.filePath,
      purpose: d.purpose,
      incoming: d.incoming,
      outgoing: d.outgoing,
    }
  })
  const serializedEdges = edges.map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    sourceHandle: e.sourceHandle || 'source-right',
    targetHandle: e.targetHandle || 'target-left',
    label: e.label,
    mode: e.mode,
    trigger: e.trigger,
  }))

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Sales Insights Assistant — Interactive Architecture Map</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #060b16; color: #e2e8f0; overflow: hidden; height: 100vh; display: flex; flex-direction: column; }
    header { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 18px; background: #0b1324; border-bottom: 1px solid #1e293b; z-index: 20; flex-wrap: wrap; }
    .title { font-size: 14px; font-weight: 700; color: #f8fafc; }
    .sub { font-size: 11px; color: #38bdf8; font-family: monospace; margin-top: 2px; }
    .controls { display: flex; gap: 8px; flex-wrap: wrap; }
    button { background: #0f172a; color: #e2e8f0; border: 1px solid #334155; border-radius: 8px; padding: 6px 12px; font-size: 12px; font-weight: 600; cursor: pointer; }
    button:hover { border-color: #22d3ee; color: #67e8f9; }
    #viewport { position: relative; flex: 1; overflow: hidden; background-image: radial-gradient(#1e293b 1px, transparent 1px); background-size: 24px 24px; cursor: grab; }
    #viewport:active { cursor: grabbing; }
    #world { position: absolute; top: 0; left: 0; transform-origin: 0 0; }
    svg#edges { position: absolute; top: 0; left: 0; width: 4200px; height: 2200px; overflow: visible; pointer-events: none; }
    .edge-hit { pointer-events: stroke; cursor: pointer; }
    .node { position: absolute; width: 225px; padding: 12px 14px; border-radius: 12px; background: #0b1324; border: 2px solid #475569; box-shadow: 0 10px 25px rgba(0,0,0,0.45); cursor: grab; user-select: none; transition: box-shadow 0.15s; }
    .node:active { cursor: grabbing; }
    .node.selected { border-color: #67e8f9 !important; box-shadow: 0 0 0 3px rgba(34, 211, 238, 0.3), 0 14px 30px rgba(0,0,0,0.6); z-index: 10; }
    .badge { display: inline-block; font-size: 9px; font-weight: 800; text-transform: uppercase; padding: 2px 6px; border-radius: 4px; margin-bottom: 5px; }
    .n-label { font-size: 12.5px; font-weight: 700; color: #fff; }
    .n-sub { font-size: 10px; font-family: monospace; color: #94a3b8; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    #hud { position: fixed; bottom: 16px; right: 16px; width: 340px; max-width: calc(100vw - 32px); background: rgba(11, 19, 36, 0.95); border: 1px solid #334155; border-radius: 12px; padding: 14px; font-size: 12px; box-shadow: 0 14px 35px rgba(0,0,0,0.65); z-index: 30; }
    #hud h3 { font-size: 13px; color: #67e8f9; margin-bottom: 4px; }
    #hud .meta { font-family: monospace; font-size: 10.5px; color: #94a3b8; margin-bottom: 8px; }
    #hud p { color: #cbd5e1; line-height: 1.45; }
  </style>
</head>
<body>
  <header>
    <div>
      <div class="title">Sales Insights Assistant — Interactive Architecture Map</div>
      <div class="sub">Drag blocks • Scroll to zoom • Drag background to pan • Click node or edge to highlight</div>
    </div>
    <div class="controls">
      <button onclick="zoomBy(1.15)">Zoom +</button>
      <button onclick="zoomBy(0.87)">Zoom −</button>
      <button onclick="fitView()">Fit View</button>
      <button onclick="resetLayout()">Reset Layout</button>
    </div>
  </header>
  <div id="viewport">
    <div id="world">
      <svg id="edges">
        <defs>
          <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b" />
          </marker>
          <marker id="arr-hi" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#22d3ee" />
          </marker>
        </defs>
      </svg>
      <div id="nodes"></div>
    </div>
  </div>
  <div id="hud">
    <h3 id="hud-title">LangGraph Supervisor</h3>
    <div class="meta" id="hud-meta">app/agents/supervisor.py</div>
    <p id="hud-desc">Click any component block or arrow to inspect its role and highlight its connections.</p>
  </div>

  <script>
    const INITIAL_NODES = ${JSON.stringify(serializedNodes)};
    const EDGES = ${JSON.stringify(serializedEdges)};
    const LAYER_COLORS = ${JSON.stringify(LAYER_COLORS)};
    const NODE_W = 225, NODE_H = 78;

    let nodes = INITIAL_NODES.map(n => ({ ...n }));
    let selectedNodeId = 'supervisor';
    let selectedEdgeId = null;
    let scale = 0.55, panX = 40, panY = 90;

    const viewport = document.getElementById('viewport');
    const world = document.getElementById('world');
    const nodesEl = document.getElementById('nodes');
    const edgesEl = document.getElementById('edges');

    function applyTransform() {
      world.style.transform = \`translate(\${panX}px, \${panY}px) scale(\${scale})\`;
    }

    function handlePt(n, handle, fallback) {
      const side = (handle || fallback).split('-')[1] || fallback;
      if (side === 'left') return { x: n.x, y: n.y + NODE_H / 2, dir: 'left' };
      if (side === 'right') return { x: n.x + NODE_W, y: n.y + NODE_H / 2, dir: 'right' };
      if (side === 'top') return { x: n.x + NODE_W / 2, y: n.y, dir: 'top' };
      return { x: n.x + NODE_W / 2, y: n.y + NODE_H, dir: 'bottom' };
    }

    function orthoPath(sx, sy, sDir, tx, ty, tDir) {
      if (sDir === 'top' && tDir === 'top') {
        const ay = Math.min(sy, ty) - 90;
        return { d: \`M \${sx} \${sy} L \${sx} \${ay} L \${tx} \${ay} L \${tx} \${ty}\`, lx: (sx + tx) / 2, ly: ay };
      }
      if (sDir === 'right' && tDir === 'left' && tx > sx) {
        const mx = (sx + tx) / 2;
        return { d: \`M \${sx} \${sy} L \${mx} \${sy} L \${mx} \${ty} L \${tx} \${ty}\`, lx: mx, ly: (sy + ty) / 2 };
      }
      if (sDir === 'bottom' && tDir === 'top' && ty > sy) {
        const my = (sy + ty) / 2;
        return { d: \`M \${sx} \${sy} L \${sx} \${my} L \${tx} \${my} L \${tx} \${ty}\`, lx: (sx + tx) / 2, ly: my };
      }
      if (sDir === 'top' && tDir === 'bottom' && sy > ty) {
        const my = (sy + ty) / 2;
        return { d: \`M \${sx} \${sy} L \${sx} \${my} L \${tx} \${my} L \${tx} \${ty}\`, lx: (sx + tx) / 2, ly: my };
      }
      if (sDir === 'bottom' && (tDir === 'left' || tDir === 'right')) {
        return { d: \`M \${sx} \${sy} L \${sx} \${ty} L \${tx} \${ty}\`, lx: (sx + tx) / 2, ly: ty };
      }
      if (sDir === 'right' && tDir === 'top') {
        return { d: \`M \${sx} \${sy} L \${tx} \${sy} L \${tx} \${ty}\`, lx: (sx + tx) / 2, ly: sy };
      }
      const mx = (sx + tx) / 2;
      return { d: \`M \${sx} \${sy} L \${mx} \${sy} L \${mx} \${ty} L \${tx} \${ty}\`, lx: mx, ly: (sy + ty) / 2 };
    }

    function renderEdges() {
      const defs = edgesEl.querySelector('defs').outerHTML;
      let html = defs;
      const nodeMap = new Map(nodes.map(n => [n.id, n]));
      for (const e of EDGES) {
        const s = nodeMap.get(e.source), t = nodeMap.get(e.target);
        if (!s || !t) continue;
        const sp = handlePt(s, e.sourceHandle, 'source-right');
        const tp = handlePt(t, e.targetHandle, 'target-left');
        const p = orthoPath(sp.x, sp.y, sp.dir, tp.x, tp.y, tp.dir);
        const hi = e.id === selectedEdgeId || (!selectedEdgeId && (e.source === selectedNodeId || e.target === selectedNodeId));
        const col = hi ? '#22d3ee' : '#475569';
        const sw = hi ? 2.6 : 1.5;
        html += \`<path d="\${p.d}" fill="none" stroke="\${col}" stroke-width="\${sw}" marker-end="url(#\${hi ? 'arr-hi' : 'arr'})" />\`;
        html += \`<path class="edge-hit" data-edge="\${e.id}" d="\${p.d}" fill="none" stroke="transparent" stroke-width="14" />\`;
        const pw = Math.max(52, e.label.length * 6.3 + 12);
        html += \`<g transform="translate(\${p.lx}, \${p.ly})"><rect x="\${-pw/2}" y="-10" width="\${pw}" height="20" rx="4" fill="#060b16" fill-opacity="0.92" /><text x="0" y="3.5" text-anchor="middle" font-size="10.5" font-weight="\${hi ? '700' : '500'}" fill="\${hi ? '#67e8f9' : '#94a3b8'}">\${e.label}</text></g>\`;
      }
      edgesEl.innerHTML = html;
      edgesEl.querySelectorAll('.edge-hit').forEach(el => {
        el.addEventListener('click', (ev) => {
          ev.stopPropagation();
          selectedEdgeId = el.getAttribute('data-edge');
          const edge = EDGES.find(x => x.id === selectedEdgeId);
          if (edge) {
            document.getElementById('hud-title').textContent = \`\${edge.source} → \${edge.target} (\${edge.label})\`;
            document.getElementById('hud-meta').textContent = edge.mode;
            document.getElementById('hud-desc').textContent = edge.trigger;
          }
          renderAll();
        });
      });
    }

    function renderNodes() {
      nodesEl.innerHTML = '';
      for (const n of nodes) {
        const col = LAYER_COLORS[n.layer] || LAYER_COLORS.client;
        const div = document.createElement('div');
        div.className = 'node' + (!selectedEdgeId && n.id === selectedNodeId ? ' selected' : '');
        div.style.left = n.x + 'px';
        div.style.top = n.y + 'px';
        div.style.borderColor = col.border;
        div.innerHTML = \`
          <span class="badge" style="background:\${col.badgeBg};color:\${col.badgeText}">\${n.layer}</span>
          <div class="n-label">\${n.label}</div>
          <div class="n-sub">\${n.subtitle}</div>
        \`;
        let dragging = false, startX = 0, startY = 0, origX = 0, origY = 0, moved = false;
        div.addEventListener('pointerdown', (ev) => {
          ev.stopPropagation();
          dragging = true; moved = false;
          startX = ev.clientX; startY = ev.clientY;
          origX = n.x; origY = n.y;
          div.setPointerCapture(ev.pointerId);
        });
        div.addEventListener('pointermove', (ev) => {
          if (!dragging) return;
          const dx = (ev.clientX - startX) / scale;
          const dy = (ev.clientY - startY) / scale;
          if (Math.abs(dx) > 2 || Math.abs(dy) > 2) moved = true;
          n.x = origX + dx;
          n.y = origY + dy;
          div.style.left = n.x + 'px';
          div.style.top = n.y + 'px';
          renderEdges();
        });
        div.addEventListener('pointerup', () => {
          dragging = false;
          if (!moved) {
            selectedEdgeId = null;
            selectedNodeId = n.id;
            document.getElementById('hud-title').textContent = n.label;
            document.getElementById('hud-meta').textContent = n.filePath;
            document.getElementById('hud-desc').textContent = n.purpose;
            renderAll();
          }
        });
        nodesEl.appendChild(div);
      }
    }

    function renderAll() {
      renderNodes();
      renderEdges();
      applyTransform();
    }

    function zoomBy(factor) {
      scale = Math.max(0.2, Math.min(2, scale * factor));
      applyTransform();
    }

    function fitView() {
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const n of nodes) {
        minX = Math.min(minX, n.x); minY = Math.min(minY, n.y - 80);
        maxX = Math.max(maxX, n.x + NODE_W); maxY = Math.max(maxY, n.y + NODE_H);
      }
      const vw = viewport.clientWidth, vh = viewport.clientHeight;
      scale = Math.min(1.1, Math.min((vw - 80) / (maxX - minX), (vh - 80) / (maxY - minY)));
      panX = (vw - (maxX - minX) * scale) / 2 - minX * scale;
      panY = (vh - (maxY - minY) * scale) / 2 - minY * scale;
      applyTransform();
    }

    function resetLayout() {
      nodes = INITIAL_NODES.map(n => ({ ...n }));
      renderAll();
      fitView();
    }

    let panning = false, pStartX = 0, pStartY = 0, pOrigX = 0, pOrigY = 0;
    viewport.addEventListener('pointerdown', (ev) => {
      panning = true; pStartX = ev.clientX; pStartY = ev.clientY; pOrigX = panX; pOrigY = panY;
    });
    window.addEventListener('pointermove', (ev) => {
      if (!panning) return;
      panX = pOrigX + (ev.clientX - pStartX);
      panY = pOrigY + (ev.clientY - pStartY);
      applyTransform();
    });
    window.addEventListener('pointerup', () => { panning = false; });
    viewport.addEventListener('wheel', (ev) => {
      ev.preventDefault();
      zoomBy(ev.deltaY < 0 ? 1.08 : 0.92);
    }, { passive: false });

    renderAll();
    fitView();
  </script>
</body>
</html>`

  triggerDownload(
    new Blob([html], { type: 'text/html;charset=utf-8' }),
    'sales-assistant-architecture-map.html'
  )
}
