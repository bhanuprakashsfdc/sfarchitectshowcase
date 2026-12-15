import React, { useMemo } from 'react'

/**
 * Escapes HTML special characters to guarantee XSS-safe output.
 */
function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/**
 * Escapes text for HTML while preserving intentional Mermaid `<br/>` line breaks.
 */
function formatLabelHtml(raw) {
  const escaped = escapeHtml(String(raw ?? '').trim())
  return escaped.replace(/&lt;br\s*\/?&gt;/gi, '<br />')
}

/**
 * Produces a short single-line plain preview of a node label for edge pills.
 */
function plainSingleLine(raw, maxLen = 42) {
  const cleaned = String(raw ?? '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (cleaned.length <= maxLen) return cleaned
  return cleaned.slice(0, maxLen - 1) + '…'
}

/**
 * Strips matching surrounding double or single quotes from a label/title.
 */
function stripQuotes(text) {
  const t = String(text ?? '').trim()
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return t.slice(1, -1).trim()
  }
  return t
}

/**
 * Normalizes flowchart source lines: strips comments/style directives and joins
 * multi-line node labels when `[...]`, `(...)`, or `{...}` remain open.
 */
function normalizeFlowLines(bodyLines) {
  const directiveRe = /^(%%|style\s|classDef\s|class\s|linkStyle\s|click\s|accTitle|accDescr|direction\s)/i
  const filtered = []
  for (const raw of bodyLines) {
    const line = raw.replace(/\r$/, '').replace(/%%.*$/, '').trim()
    if (!line || directiveRe.test(line)) continue
    filtered.push(line)
  }

  const joined = []
  let buffer = ''
  let depth = 0

  const countBalance = (str) => {
    let delta = 0
    let inQuote = false
    let quoteChar = ''
    for (let i = 0; i < str.length; i += 1) {
      const ch = str[i]
      if (inQuote) {
        if (ch === quoteChar && str[i - 1] !== '\\') inQuote = false
        continue
      }
      if (ch === '"' || ch === "'") {
        inQuote = true
        quoteChar = ch
        continue
      }
      if (ch === '[' || ch === '(' || ch === '{') delta += 1
      else if (ch === ']' || ch === ')' || ch === '}') delta -= 1
    }
    return delta
  }

  for (const line of filtered) {
    if (depth > 0 && !/^(end|subgraph\b)/i.test(line)) {
      buffer = buffer.endsWith('-') ? `${buffer}${line}` : `${buffer} ${line}`
      depth = Math.max(0, depth + countBalance(line))
      if (depth === 0) {
        joined.push(buffer)
        buffer = ''
      }
    } else {
      if (buffer) {
        joined.push(buffer)
        buffer = ''
      }
      const d = countBalance(line)
      if (d > 0) {
        buffer = line
        depth = d
      } else {
        joined.push(line)
        depth = 0
      }
    }
  }
  if (buffer) joined.push(buffer)

  // Split statements separated by semicolons outside quotes/brackets
  const statements = []
  for (const line of joined) {
    let cur = ''
    let bDepth = 0
    let inQ = false
    let qCh = ''
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i]
      if (inQ) {
        cur += ch
        if (ch === qCh && line[i - 1] !== '\\') inQ = false
        continue
      }
      if (ch === '"' || ch === "'") {
        inQ = true
        qCh = ch
        cur += ch
        continue
      }
      if (ch === '[' || ch === '(' || ch === '{') bDepth += 1
      else if ((ch === ']' || ch === ')' || ch === '}') && bDepth > 0) bDepth -= 1

      if (ch === ';' && bDepth === 0) {
        if (cur.trim()) statements.push(cur.trim())
        cur = ''
      } else {
        cur += ch
      }
    }
    if (cur.trim()) statements.push(cur.trim())
  }
  return statements
}

/**
 * Reads a delimited node shape starting at `pos` (pointing to `[`, `(`, or `{`).
 */
function readShapeDelimiter(str, pos) {
  const rest = str.slice(pos)
  const pairs = [
    { open: '[(', close: ')]', shape: 'db' },
    { open: '([', close: '])', shape: 'stadium' },
    { open: '[[', close: ']]', shape: 'subroutine' },
    { open: '(((', close: ')))', shape: 'circle' },
    { open: '((', close: '))', shape: 'circle' },
    { open: '{{', close: '}}', shape: 'decision' },
    { open: '[/', close: '/]', shape: 'io' },
    { open: '[\\', close: '\\]', shape: 'io' },
    { open: '[', close: ']', shape: 'rect' },
    { open: '(', close: ')', shape: 'round' },
    { open: '{', close: '}', shape: 'decision' }
  ]

  for (const pair of pairs) {
    if (!rest.startsWith(pair.open)) continue
    const start = pos + pair.open.length
    if (pair.open.length === 1) {
      // Balance matching single-char delimiters so e.g. `foo(bar)` inside `[...]` works
      let nesting = 1
      let inQ = false
      let qCh = ''
      for (let i = start; i < str.length; i += 1) {
        const ch = str[i]
        if (inQ) {
          if (ch === qCh && str[i - 1] !== '\\') inQ = false
          continue
        }
        if (ch === '"' || ch === "'") {
          inQ = true
          qCh = ch
          continue
        }
        if (ch === pair.open) nesting += 1
        else if (ch === pair.close) {
          nesting -= 1
          if (nesting === 0) {
            return {
              shape: pair.shape,
              label: stripQuotes(str.slice(start, i)),
              nextPos: i + 1
            }
          }
        }
      }
      // Unclosed delimiter fallback (e.g. truncated diagram)
      return {
        shape: pair.shape,
        label: stripQuotes(str.slice(start)),
        nextPos: str.length
      }
    }

    const endIdx = str.indexOf(pair.close, start)
    if (endIdx !== -1) {
      return {
        shape: pair.shape,
        label: stripQuotes(str.slice(start, endIdx)),
        nextPos: endIdx + pair.close.length
      }
    }
    return {
      shape: pair.shape,
      label: stripQuotes(str.slice(start)),
      nextPos: str.length
    }
  }
  return null
}

/**
 * Reads a node token (ID + optional shape + optional :::class) from `str` at `pos`.
 */
function readNodeToken(str, pos) {
  let i = pos
  while (i < str.length && /\s/.test(str[i])) i += 1
  if (i >= str.length) return null

  const idMatch = str.slice(i).match(/^[A-Za-z0-9_.:]+(?:-[A-Za-z0-9_.:]+)*/)
  if (!idMatch) return null
  const id = idMatch[0]
  i += id.length

  let shape = null
  let label = null
  if (i < str.length && (str[i] === '[' || str[i] === '(' || str[i] === '{')) {
    const parsed = readShapeDelimiter(str, i)
    if (parsed) {
      shape = parsed.shape
      label = parsed.label
      i = parsed.nextPos
    }
  }

  // Skip optional :::className shorthand
  const clsMatch = str.slice(i).match(/^:::[A-Za-z0-9_-]+/)
  if (clsMatch) i += clsMatch[0].length

  return { id, shape, label, nextPos: i }
}

/**
 * Reads an edge operator (`-->`, `-.->`, `==>`, `---|label|`, `-- text -->`, etc.).
 */
function readEdgeOperator(str, pos) {
  let i = pos
  while (i < str.length && /\s/.test(str[i])) i += 1
  if (i >= str.length) return null
  const rest = str.slice(i)

  const patterns = [
    // Dashed with inline label: -. label .-> or -. label .-
    { re: /^<?-\.\s*([^.]+?)\s*\.->/, style: 'dashed', labelGroup: 1 },
    { re: /^-\.\s*([^.]+?)\s*\.-/, style: 'dashed', labelGroup: 1 },
    // Dashed standard: -.-> , <-.-> , -..-> , -.-
    { re: /^<?-\.+->/, style: 'dashed', labelGroup: 0 },
    { re: /^-\.+-/, style: 'dashed', labelGroup: 0 },
    // Thick with inline label: == label ==>
    { re: /^<?==\s*([^=]+?)\s*==>/, style: 'thick', labelGroup: 1 },
    // Thick standard: ==> , <==> , ===
    { re: /^<?==+>/, style: 'thick', labelGroup: 0 },
    { re: /^===+/, style: 'thick', labelGroup: 0 },
    // Solid with inline label: -- label --> or -- label ---
    { re: /^--\s+([^>-].*?)\s+--+[>ox]?/, style: 'solid', labelGroup: 1 },
    // Solid standard: --> , <--> , -----> , --- , --o , --x
    { re: /^<?--+>/, style: 'solid', labelGroup: 0 },
    { re: /^--+[ox]/, style: 'solid', labelGroup: 0 },
    { re: /^---+/, style: 'solid', labelGroup: 0 }
  ]

  let matched = null
  let style = 'solid'
  let inlineLabel = ''

  for (const p of patterns) {
    const m = rest.match(p.re)
    if (m) {
      matched = m[0]
      style = p.style
      if (p.labelGroup && m[p.labelGroup]) {
        inlineLabel = stripQuotes(m[p.labelGroup].trim())
      }
      break
    }
  }

  if (!matched) return null
  i += matched.length

  // Optional pipe label: |label|
  let pipeLabel = ''
  const after = str.slice(i)
  const pipeMatch = after.match(/^\s*\|([^|]*)\|/)
  if (pipeMatch) {
    pipeLabel = stripQuotes(pipeMatch[1].trim())
    i += pipeMatch[0].length
  }

  return {
    style,
    label: pipeLabel || inlineLabel,
    nextPos: i
  }
}

/**
 * Parses a flowchart / graph Mermaid source into nodes, edges, and subgraphs.
 */
function parseFlowchart(lines) {
  const header = (lines[0] || '').trim()
  const dirMatch = header.match(/^(?:flowchart|graph)\s+(TD|TB|LR|RL|BT)/i)
  const direction = dirMatch ? dirMatch[1].toUpperCase() : 'TD'

  const nodes = new Map()
  const edges = []
  const subgraphs = []
  const sgStack = []

  const ensureNode = (id, shape, label) => {
    const currentSg = sgStack.length ? sgStack[sgStack.length - 1] : null
    if (!nodes.has(id)) {
      nodes.set(id, {
        id,
        label: label || id,
        shape: shape || 'rect',
        subgraphId: currentSg ? currentSg.id : null
      })
    } else {
      const existing = nodes.get(id)
      if (label && (existing.label === existing.id || label.length >= existing.label.length)) {
        existing.label = label
      }
      if (shape && existing.shape === 'rect') {
        existing.shape = shape
      }
      if (!existing.subgraphId && currentSg) {
        existing.subgraphId = currentSg.id
      }
    }
    if (currentSg && !currentSg.nodeIds.includes(id)) {
      currentSg.nodeIds.push(id)
    }
  }

  const statements = normalizeFlowLines(lines.slice(1))

  for (const stmt of statements) {
    const sgMatch = stmt.match(/^subgraph\s+(.+)$/i)
    if (sgMatch) {
      const rawSg = sgMatch[1].trim()
      let sgId = `sg_${subgraphs.length + 1}`
      let sgTitle = rawSg
      const bracketMatch = rawSg.match(/^([A-Za-z0-9_.-]+)\s*\[(.+)\]$/)
      if (bracketMatch) {
        sgId = bracketMatch[1].trim()
        sgTitle = stripQuotes(bracketMatch[2].trim())
      } else {
        sgTitle = stripQuotes(rawSg)
        sgId = sgTitle.replace(/[^A-Za-z0-9_-]+/g, '_').slice(0, 32) || sgId
      }
      const sg = { id: sgId, title: sgTitle, nodeIds: [] }
      subgraphs.push(sg)
      sgStack.push(sg)
      continue
    }

    if (/^end$/i.test(stmt)) {
      if (sgStack.length > 0) sgStack.pop()
      continue
    }

    // Parse node groups & edges in statement
    let pos = 0
    let prevGroup = null

    while (pos < stmt.length) {
      const group = []
      while (pos < stmt.length) {
        const tok = readNodeToken(stmt, pos)
        if (!tok) break
        ensureNode(tok.id, tok.shape, tok.label)
        group.push(tok.id)
        pos = tok.nextPos
        const ampMatch = stmt.slice(pos).match(/^\s*&\s*/)
        if (ampMatch) {
          pos += ampMatch[0].length
        } else {
          break
        }
      }

      if (group.length === 0) break

      if (prevGroup) {
        for (const fromId of prevGroup.nodes) {
          for (const toId of group) {
            edges.push({
              from: fromId,
              to: toId,
              label: prevGroup.edge.label,
              style: prevGroup.edge.style
            })
          }
        }
      }

      const edgeOp = readEdgeOperator(stmt, pos)
      if (!edgeOp) break
      prevGroup = { nodes: group, edge: edgeOp }
      pos = edgeOp.nextPos
    }
  }

  return { direction, nodes, edges, subgraphs }
}

/**
 * Computes topological tiers (ranks) for a subset of nodes and edges,
 * safely breaking cycles by flagging back-edges.
 */
function computeTiers(nodeIds, internalEdges) {
  const idSet = new Set(nodeIds)
  const adj = new Map()
  const inDeg = new Map()

  for (const id of nodeIds) {
    adj.set(id, [])
    inDeg.set(id, 0)
  }

  const scopedEdges = internalEdges.filter((e) => idSet.has(e.from) && idSet.has(e.to))
  for (const edge of scopedEdges) {
    adj.get(edge.from).push(edge)
    inDeg.set(edge.to, (inDeg.get(edge.to) || 0) + 1)
  }

  // Classify back-edges via DFS
  const state = new Map() // 0 = unvisited, 1 = visiting, 2 = done
  const backEdgeSet = new Set()

  const dfs = (u) => {
    state.set(u, 1)
    for (const edge of adj.get(u) || []) {
      const vState = state.get(edge.to) || 0
      if (vState === 1 || edge.from === edge.to) {
        backEdgeSet.add(edge)
      } else if (vState === 0) {
        dfs(edge.to)
      }
    }
    state.set(u, 2)
  }

  // Start from roots first, then remaining nodes
  for (const id of nodeIds) {
    if ((inDeg.get(id) || 0) === 0 && (state.get(id) || 0) === 0) {
      dfs(id)
    }
  }
  for (const id of nodeIds) {
    if ((state.get(id) || 0) === 0) dfs(id)
  }

  // Compute longest-path rank on DAG (excluding back-edges)
  const rank = new Map()
  const dagInDeg = new Map()
  for (const id of nodeIds) {
    rank.set(id, 0)
    dagInDeg.set(id, 0)
  }
  for (const edge of scopedEdges) {
    if (backEdgeSet.has(edge)) continue
    dagInDeg.set(edge.to, (dagInDeg.get(edge.to) || 0) + 1)
  }

  const queue = []
  for (const id of nodeIds) {
    if (dagInDeg.get(id) === 0) queue.push(id)
  }

  while (queue.length > 0) {
    const u = queue.shift()
    const uRank = rank.get(u) || 0
    for (const edge of adj.get(u) || []) {
      if (backEdgeSet.has(edge)) continue
      const v = edge.to
      if (uRank + 1 > (rank.get(v) || 0)) {
        rank.set(v, uRank + 1)
      }
      dagInDeg.set(v, dagInDeg.get(v) - 1)
      if (dagInDeg.get(v) === 0) queue.push(v)
    }
  }

  const maxRank = Math.max(0, ...rank.values())
  const tiers = Array.from({ length: maxRank + 1 }, () => [])
  for (const id of nodeIds) {
    tiers[rank.get(id) || 0].push(id)
  }

  return {
    tiers: tiers.filter((t) => t.length > 0),
    rank,
    backEdgeSet
  }
}

function getShapeSvg(shape) {
  if (shape === 'db') {
    return '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true" style="flex-shrink:0"><ellipse cx="8" cy="3.5" rx="5.5" ry="2" stroke="#4f46e5" stroke-width="1.4"/><path d="M2.5 3.5v9c0 1.1 2.46 2 5.5 2s5.5-.9 5.5-2v-9" stroke="#4f46e5" stroke-width="1.4"/><path d="M2.5 8c0 1.1 2.46 2 5.5 2s5.5-.9 5.5-2" stroke="#4f46e5" stroke-width="1.2" opacity="0.6"/></svg>'
  }
  if (shape === 'decision') {
    return '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true" style="flex-shrink:0"><polygon points="8,1.5 14.5,8 8,14.5 1.5,8" stroke="#b45309" stroke-width="1.4" fill="#fef3c7"/></svg>'
  }
  if (shape === 'circle' || shape === 'stadium') {
    return '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true" style="flex-shrink:0"><circle cx="8" cy="8" r="5.5" stroke="#047857" stroke-width="1.4" fill="#d1fae5"/></svg>'
  }
  return ''
}

function getNodeCardStyle(shape) {
  const base = 'display:flex;flex-direction:column;gap:6px;padding:8px 11px;min-width:128px;max-width:260px;font-size:12px;line-height:1.4;box-shadow:0 1px 2px rgba(19,19,22,0.05);'
  if (shape === 'db') {
    return base + 'border-radius:10px;background:#eef2ff;border:1.5px solid #c7d2fe;color:#1e1b4b;'
  }
  if (shape === 'decision') {
    return base + 'border-radius:10px;background:#fffbeb;border:1.5px solid #fcd34d;color:#78350f;'
  }
  if (shape === 'circle' || shape === 'stadium') {
    return base + 'border-radius:16px;background:#ecfdf5;border:1.5px solid #6ee7b7;color:#064e3b;'
  }
  if (shape === 'round') {
    return base + 'border-radius:12px;background:#ffffff;border:1.5px solid #d4d4dc;color:#131316;'
  }
  return base + 'border-radius:8px;background:#ffffff;border:1.5px solid #d4d4dc;color:#131316;'
}

function renderTierArrowHtml(isHorizontal) {
  if (isHorizontal) {
    return '<div aria-hidden="true" style="display:flex;align-items:center;justify-content:center;padding:0 2px;flex-shrink:0;"><svg width="20" height="16" viewBox="0 0 20 16" fill="none"><line x1="1" y1="8" x2="14" y2="8" stroke="#6c47ff" stroke-width="1.6"/><polygon points="13,4 19,8 13,12" fill="#6c47ff"/></svg></div>'
  }
  return '<div aria-hidden="true" style="display:flex;align-items:center;justify-content:center;padding:2px 0;"><svg width="16" height="18" viewBox="0 0 16 18" fill="none"><line x1="8" y1="1" x2="8" y2="12" stroke="#6c47ff" stroke-width="1.6"/><polygon points="4,11 8,17 12,11" fill="#6c47ff"/></svg></div>'
}

/**
 * Renders a group of nodes and internal edges as a tiered visual flow.
 */
function renderFlowGroupHtml(nodeIds, model, isHorizontal) {
  const { nodes, edges } = model
  const { tiers, rank, backEdgeSet } = computeTiers(nodeIds, edges)
  const idSet = new Set(nodeIds)

  const outByNode = new Map()
  for (const id of nodeIds) outByNode.set(id, [])
  for (const e of edges) {
    if (idSet.has(e.from) && idSet.has(e.to)) {
      outByNode.get(e.from).push(e)
    }
  }

  const tierWrapperStyle = isHorizontal
    ? 'display:flex;flex-direction:row;align-items:center;gap:6px;overflow-x:auto;padding:4px 2px;'
    : 'display:flex;flex-direction:column;align-items:stretch;gap:4px;'

  const tierHtmls = tiers.map((tierIds, tierIdx) => {
    const nextTierIds = tiers[tierIdx + 1] || []
    const cardsHtml = tierIds
      .map((id) => {
        const node = nodes.get(id)
        const outEdges = outByNode.get(id) || []
        const icon = getShapeSvg(node.shape)

        const showEdgeChips =
          outEdges.length > 0 &&
          (outEdges.length > 1 ||
            tierIds.length > 1 ||
            nextTierIds.length > 1 ||
            outEdges.some(
              (e) =>
                e.label ||
                e.style !== 'solid' ||
                backEdgeSet.has(e) ||
                (rank.get(e.to) || 0) !== tierIdx + 1
            ))

        let chipsHtml = ''
        if (showEdgeChips) {
          const items = outEdges
            .map((e) => {
              const targetNode = nodes.get(e.to)
              const targetLabel = plainSingleLine(targetNode ? targetNode.label : e.to, 30)
              const isBack = backEdgeSet.has(e)
              const arrowGlyph = isBack
                ? '↺'
                : e.style === 'dashed'
                  ? '┄▶'
                  : e.style === 'thick'
                    ? '═▶'
                    : isHorizontal
                      ? '→'
                      : '↓'
              const chipBg = isBack ? '#fef3c7' : '#f4f4f8'
              const chipBorder = isBack ? '#f59e0b' : '#e2e2ea'
              const labelBadge = e.label
                ? `<span style="font-weight:700;color:#5a3ad6;margin-right:3px;">${escapeHtml(plainSingleLine(e.label, 28))}</span>`
                : ''
              return `<div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;padding:3px 6px;border-radius:6px;background:${chipBg};border:1px solid ${chipBorder};font-size:11px;line-height:1.3;color:#3f3f4e;">${labelBadge}<span style="color:#6c47ff;font-weight:700;">${arrowGlyph}</span><span style="font-weight:600;color:#131316;">${escapeHtml(targetLabel)}</span></div>`
            })
            .join('')
          chipsHtml = `<div style="display:flex;flex-direction:column;gap:3px;padding-top:4px;border-top:1px dashed rgba(19,19,22,0.12);">${items}</div>`
        }

        return `<div class="wb-mermaid-node" data-node-id="${escapeHtml(node.id)}" style="${getNodeCardStyle(node.shape)}"><div style="display:flex;align-items:flex-start;gap:6px;font-weight:600;">${icon}<span>${formatLabelHtml(node.label)}</span></div>${chipsHtml}</div>`
      })
      .join('')

    const tierContainerStyle = isHorizontal
      ? 'display:flex;flex-direction:column;gap:8px;align-items:stretch;flex-shrink:0;'
      : 'display:flex;flex-wrap:wrap;justify-content:center;align-items:stretch;gap:10px;'

    return `<div class="wb-mermaid-tier" style="${tierContainerStyle}">${cardsHtml}</div>`
  })

  return `<div style="${tierWrapperStyle}">${tierHtmls.join(renderTierArrowHtml(isHorizontal))}</div>`
}

/**
 * Renders a complete flowchart/graph Mermaid block into HTML.
 */
function renderFlowchartHtml(lines, rawSource, badgeLabel = 'Flowchart') {
  const model = parseFlowchart(lines)
  const { direction, nodes, edges, subgraphs } = model
  const isHorizontal = direction === 'LR' || direction === 'RL'
  const dirLabel = isHorizontal ? 'Left → Right' : direction === 'BT' ? 'Bottom → Top' : 'Top → Down'

  let bodyHtml = ''

  if (nodes.size === 0) {
    bodyHtml =
      '<div style="padding:12px;font-size:12.5px;color:#5e5f6e;">No visual nodes parsed. Expand source below to inspect raw Mermaid syntax.</div>'
  } else if (subgraphs.length > 0) {
    const sgHtmls = subgraphs
      .filter((sg) => sg.nodeIds.length > 0)
      .map((sg) => {
        const inner = renderFlowGroupHtml(sg.nodeIds, model, isHorizontal)
        return `<div class="wb-mermaid-subgraph" style="border:1.5px solid #ddd6fe;background:#faf9ff;border-radius:10px;padding:10px 12px;"><div style="display:flex;align-items:center;gap:6px;margin-bottom:10px;font-size:11.5px;font-weight:700;color:#5a3ad6;text-transform:uppercase;letter-spacing:0.04em;"><span style="display:inline-block;width:7px;height:7px;border-radius:999px;background:#6c47ff;"></span><span>${escapeHtml(sg.title)}</span></div>${inner}</div>`
      })

    const orphanIds = [...nodes.values()].filter((n) => !n.subgraphId).map((n) => n.id)
    if (orphanIds.length > 0) {
      sgHtmls.push(
        `<div class="wb-mermaid-subgraph" style="border:1px solid #e6e6ea;background:#fafafb;border-radius:10px;padding:10px 12px;"><div style="font-size:11.5px;font-weight:700;color:#5e5f6e;margin-bottom:10px;text-transform:uppercase;letter-spacing:0.04em;">Shared / External</div>${renderFlowGroupHtml(orphanIds, model, isHorizontal)}</div>`
      )
    }

    const crossEdges = edges.filter((e) => {
      const fromSg = nodes.get(e.from)?.subgraphId || null
      const toSg = nodes.get(e.to)?.subgraphId || null
      return fromSg !== toSg
    })

    let crossHtml = ''
    if (crossEdges.length > 0) {
      const items = crossEdges
        .map((e) => {
          const fromL = plainSingleLine(nodes.get(e.from)?.label || e.from, 30)
          const toL = plainSingleLine(nodes.get(e.to)?.label || e.to, 30)
          const arrow = e.style === 'dashed' ? '┄▶' : '→'
          const lbl = e.label ? ` <span style="color:#5a3ad6;font-weight:700;">[${escapeHtml(plainSingleLine(e.label, 28))}]</span>` : ''
          return `<span style="display:inline-flex;align-items:center;gap:5px;padding:4px 8px;border-radius:6px;background:#fff;border:1px solid #e6e6ea;font-size:11.5px;"><strong>${escapeHtml(fromL)}</strong>${lbl} <span style="color:#6c47ff;font-weight:700;">${arrow}</span> <strong>${escapeHtml(toL)}</strong></span>`
        })
        .join('')
      crossHtml = `<div style="margin-top:10px;padding:8px 10px;border-radius:8px;background:#f7f7f8;border:1px solid #e6e6ea;"><div style="font-size:11px;font-weight:700;color:#5e5f6e;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.04em;">Cross-Zone Flows</div><div style="display:flex;flex-wrap:wrap;gap:6px;">${items}</div></div>`
    }

    bodyHtml = `<div style="display:flex;flex-direction:column;gap:12px;">${sgHtmls.join('')}${crossHtml}</div>`
  } else {
    bodyHtml = renderFlowGroupHtml([...nodes.keys()], model, isHorizontal)
  }

  return wrapMermaidCard({
    badge: badgeLabel,
    meta: `${nodes.size} nodes · ${edges.length} links · ${dirLabel}`,
    bodyHtml,
    rawSource
  })
}

/**
 * Parses a sequenceDiagram Mermaid block into participants and ordered steps.
 */
function parseSequenceDiagram(lines) {
  const participants = []
  const byId = new Map()
  const steps = []

  const ensureParticipant = (rawId, label, kind = 'participant') => {
    const cleanId = rawId.trim()
    if (!cleanId) return null
    if (byId.has(cleanId)) return byId.get(cleanId)
    // Case-insensitive match fallback (e.g. AWS_IOT vs AWS_IoT)
    for (const [k, p] of byId.entries()) {
      if (k.toLowerCase() === cleanId.toLowerCase()) return p
    }
    const p = { id: cleanId, label: label ? stripQuotes(label) : cleanId, kind }
    participants.push(p)
    byId.set(cleanId, p)
    return p
  }

  let depth = 0

  for (const rawLine of lines.slice(1)) {
    const line = rawLine.replace(/\r$/, '').replace(/%%.*$/, '').trim()
    if (!line) continue
    if (/^(autonumber|activate\s|deactivate\s)/i.test(line)) continue

    const partMatch = line.match(/^(participant|actor)\s+([A-Za-z0-9_.-]+)(?:\s+as\s+(.+))?$/i)
    if (partMatch) {
      ensureParticipant(partMatch[2], partMatch[3] || partMatch[2], partMatch[1].toLowerCase())
      continue
    }

    const blockMatch = line.match(/^(alt|else|opt|loop|par|and|critical|break)\b(.*)$/i)
    if (blockMatch) {
      const kind = blockMatch[1].toLowerCase()
      const text = blockMatch[2].trim()
      if (kind === 'else' || kind === 'and') {
        steps.push({ type: 'block', kind, text, depth: Math.max(0, depth - 1) })
      } else {
        steps.push({ type: 'block', kind, text, depth })
        depth += 1
      }
      continue
    }

    if (/^end$/i.test(line)) {
      depth = Math.max(0, depth - 1)
      continue
    }

    if (/^rect\b/i.test(line)) {
      depth += 1
      continue
    }

    const noteMatch = line.match(/^Note\s+(over|left of|right of)\s+([^:]+):\s*(.*)$/i)
    if (noteMatch) {
      const targets = noteMatch[2].split(',').map((s) => ensureParticipant(s.trim())).filter(Boolean)
      steps.push({
        type: 'note',
        placement: noteMatch[1].toLowerCase(),
        targets: targets.map((t) => t.id),
        text: noteMatch[3].trim(),
        depth
      })
      continue
    }

    const msgMatch = line.match(
      /^([A-Za-z0-9_.-]+)[+-]?\s*(-->>|->>|-->|->|--\)|-\)|--x|-x)\s*[+-]?([A-Za-z0-9_.-]+)\s*:\s*(.*)$/
    )
    if (msgMatch) {
      const from = ensureParticipant(msgMatch[1])
      const op = msgMatch[2]
      const to = ensureParticipant(msgMatch[3])
      const text = msgMatch[4].trim()
      steps.push({
        type: 'message',
        from: from.id,
        to: to.id,
        dashed: op.startsWith('--'),
        text,
        depth
      })
    }
  }

  return { participants, steps }
}

/**
 * Renders a sequenceDiagram into a visual swimlane/step table with solid & dashed arrows.
 */
function renderSequenceHtml(lines, rawSource) {
  const { participants, steps } = parseSequenceDiagram(lines)

  if (participants.length === 0 || steps.length === 0) {
    return wrapMermaidCard({
      badge: 'Sequence Diagram',
      meta: `${participants.length} actors · ${steps.length} steps`,
      bodyHtml:
        '<div style="padding:12px;font-size:12.5px;color:#5e5f6e;">No sequence messages parsed. Expand source below to inspect raw Mermaid syntax.</div>',
      rawSource
    })
  }

  const indexOf = new Map(participants.map((p, idx) => [p.id, idx]))
  const n = participants.length
  const minTrackWidth = Math.max(520, n * 145)

  const headerCells = participants
    .map((p) => {
      const icon =
        p.kind === 'actor'
          ? '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true" style="flex-shrink:0"><circle cx="8" cy="4.5" r="2.5" stroke="#6c47ff" stroke-width="1.4"/><path d="M3 13.5c0-2.4 2.2-4 5-4s5 1.6 5 4" stroke="#6c47ff" stroke-width="1.4" stroke-linecap="round"/></svg>'
          : ''
      const subId =
        p.label !== p.id
          ? `<span style="font-size:10px;color:#7a7b8c;font-family:var(--mono,monospace);">${escapeHtml(p.id)}</span>`
          : ''
      return `<div style="padding:6px 6px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;"><div style="display:inline-flex;align-items:center;gap:5px;padding:6px 10px;border-radius:8px;background:#ffffff;border:1.5px solid #d4d4dc;box-shadow:0 1px 2px rgba(19,19,22,0.04);font-size:12px;font-weight:700;color:#131316;max-width:100%;word-break:break-word;">${icon}<span>${formatLabelHtml(p.label)}</span></div>${subId}</div>`
    })
    .join('')

  const lifelineColumns = participants
    .map(
      () =>
        '<div style="position:relative;height:100%;"><div style="position:absolute;left:50%;top:0;bottom:0;width:0;border-left:1.5px dashed #dcdce4;"></div></div>'
    )
    .join('')

  let msgNum = 0
  const rowsHtml = steps
    .map((step) => {
      if (step.type === 'block') {
        const isAlt = step.kind === 'alt' || step.kind === 'else'
        const badgeBg = isAlt ? '#ede9fe' : '#e0f2fe'
        const badgeColor = isAlt ? '#5a3ad6' : '#0369a1'
        const borderLeft = isAlt ? '#6c47ff' : '#0284c7'
        const indentPx = step.depth * 10
        return `<div style="display:grid;grid-template-columns:36px 1fr;align-items:center;"><div style="font-size:10px;color:#9394a1;text-align:center;">·</div><div style="position:relative;padding:5px 8px;margin-left:${indentPx}px;background:#f7f7fb;border-top:1px solid #e6e6ea;border-bottom:1px solid #e6e6ea;border-left:3px solid ${borderLeft};display:flex;align-items:center;gap:8px;"><span style="font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;padding:2px 6px;border-radius:4px;background:${badgeBg};color:${badgeColor};">${escapeHtml(step.kind)}</span><span style="font-size:11.5px;font-weight:600;color:#3f3f4e;">${formatLabelHtml(step.text)}</span></div></div>`
      }

      if (step.type === 'note') {
        const idxs = step.targets.map((id) => indexOf.get(id)).filter((v) => v !== undefined)
        const minIdx = idxs.length ? Math.min(...idxs) : 0
        const maxIdx = idxs.length ? Math.max(...idxs) : n - 1
        const leftPct = (minIdx / n) * 100
        const widthPct = ((maxIdx - minIdx + 1) / n) * 100
        return `<div style="display:grid;grid-template-columns:36px 1fr;align-items:stretch;"><div style="display:flex;align-items:center;justify-content:center;font-size:10.5px;color:#9394a1;">✎</div><div style="position:relative;padding:6px 0;"><div style="position:absolute;inset:0;display:grid;grid-template-columns:repeat(${n},1fr);pointer-events:none;">${lifelineColumns}</div><div style="position:relative;z-index:1;margin-left:${leftPct.toFixed(3)}%;width:${widthPct.toFixed(3)}%;padding:0 8px;"><div style="background:#fffbeb;border:1px solid #fcd34d;border-radius:6px;padding:5px 9px;font-size:11.5px;color:#78350f;text-align:center;line-height:1.35;">${formatLabelHtml(step.text)}</div></div></div></div>`
      }

      msgNum += 1
      const fromIdx = indexOf.get(step.from) ?? 0
      const toIdx = indexOf.get(step.to) ?? 0
      const strokeColor = step.dashed ? '#5e5f6e' : '#6c47ff'
      const lineStyle = step.dashed ? 'dashed' : 'solid'

      // Self-call
      if (fromIdx === toIdx) {
        const centerPct = ((fromIdx + 0.5) / n) * 100
        const boxWidthPct = Math.min(48, Math.max(22, (1 / n) * 100))
        const leftPct = Math.min(100 - boxWidthPct, Math.max(0, centerPct - boxWidthPct / 2))
        return `<div style="display:grid;grid-template-columns:36px 1fr;align-items:stretch;"><div style="display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:#7a7b8c;font-family:var(--mono,monospace);">${msgNum}</div><div style="position:relative;padding:6px 0;"><div style="position:absolute;inset:0;display:grid;grid-template-columns:repeat(${n},1fr);pointer-events:none;">${lifelineColumns}</div><div style="position:relative;z-index:1;margin-left:${leftPct.toFixed(3)}%;width:${boxWidthPct.toFixed(3)}%;padding:0 6px;"><div style="display:flex;align-items:center;gap:6px;justify-content:center;background:#f5f3ff;border:1px solid #ddd6fe;border-radius:6px;padding:4px 8px;font-size:11.5px;color:#131316;"><span style="color:#6c47ff;font-weight:800;flex-shrink:0;">↻</span><span style="line-height:1.35;">${formatLabelHtml(step.text)}</span></div></div></div></div>`
      }

      const minIdx = Math.min(fromIdx, toIdx)
      const maxIdx = Math.max(fromIdx, toIdx)
      const leftCenterPct = ((minIdx + 0.5) / n) * 100
      const spanPct = ((maxIdx - minIdx) / n) * 100
      const isRight = toIdx > fromIdx

      const arrowHead = isRight
        ? `<svg width="8" height="10" viewBox="0 0 8 10" aria-hidden="true" style="flex-shrink:0"><polygon points="0,0 8,5 0,10" fill="${strokeColor}"/></svg>`
        : `<svg width="8" height="10" viewBox="0 0 8 10" aria-hidden="true" style="flex-shrink:0"><polygon points="8,0 0,5 8,10" fill="${strokeColor}"/></svg>`

      const lineHtml = `<div style="flex:1;height:0;border-top:2px ${lineStyle} ${strokeColor};"></div>`
      const arrowBar = isRight ? `${lineHtml}${arrowHead}` : `${arrowHead}${lineHtml}`

      return `<div style="display:grid;grid-template-columns:36px 1fr;align-items:stretch;"><div style="display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:#7a7b8c;font-family:var(--mono,monospace);">${msgNum}</div><div style="position:relative;padding:5px 0;"><div style="position:absolute;inset:0;display:grid;grid-template-columns:repeat(${n},1fr);pointer-events:none;">${lifelineColumns}</div><div style="position:relative;z-index:1;margin-left:${leftCenterPct.toFixed(3)}%;width:${spanPct.toFixed(3)}%;display:flex;flex-direction:column;align-items:stretch;padding:0 2px;"><div style="text-align:center;font-size:11.5px;line-height:1.35;color:#131316;margin-bottom:3px;padding:1px 6px;"><span style="background:rgba(255,255,255,0.92);padding:1px 5px;border-radius:4px;display:inline-block;">${formatLabelHtml(step.text)}</span></div><div style="display:flex;align-items:center;">${arrowBar}</div></div></div></div>`
    })
    .join('')

  const bodyHtml = `<div style="overflow-x:auto;"><div style="min-width:${minTrackWidth}px;"><div style="display:grid;grid-template-columns:36px repeat(${n},1fr);align-items:end;padding-bottom:6px;border-bottom:1px solid #efeff2;"><div style="font-size:10.5px;font-weight:700;color:#9394a1;text-align:center;padding-bottom:6px;">#</div>${headerCells}</div><div style="display:flex;flex-direction:column;padding-top:4px;">${rowsHtml}</div></div></div>`

  return wrapMermaidCard({
    badge: 'Sequence Diagram',
    meta: `${participants.length} actors · ${msgNum} messages`,
    bodyHtml,
    rawSource
  })
}

/**
 * Renders stateDiagram / stateDiagram-v2 using the flowchart visual engine.
 */
function renderStateDiagramHtml(lines, rawSource) {
  const synth = ['flowchart TD']
  let startCount = 0
  let endCount = 0

  for (const raw of lines.slice(1)) {
    const line = raw.replace(/\r$/, '').replace(/%%.*$/, '').trim()
    if (!line || /^state\s+/i.test(line)) continue
    const m = line.match(/^([^\s:]+)\s*-->\s*([^\s:]+)(?:\s*:\s*(.+))?$/)
    if (!m) continue
    let from = m[1].trim()
    let to = m[2].trim()
    const lbl = m[3] ? m[3].trim() : ''
    if (from === '[*]') {
      startCount += 1
      from = `__START_${startCount}((Start))`
    }
    if (to === '[*]') {
      endCount += 1
      to = `__END_${endCount}((End))`
    }
    synth.push(lbl ? `${from} -->|${lbl}| ${to}` : `${from} --> ${to}`)
  }

  return renderFlowchartHtml(synth, rawSource, 'State Diagram')
}

/**
 * Renders an erDiagram into structured entity & relationship cards.
 */
function renderErDiagramHtml(lines, rawSource) {
  const entities = new Map()
  const relations = []
  let activeEntity = null

  const ensureEntity = (name) => {
    if (!entities.has(name)) entities.set(name, { name, fields: [] })
    return entities.get(name)
  }

  for (const raw of lines.slice(1)) {
    const line = raw.replace(/\r$/, '').replace(/%%.*$/, '').trim()
    if (!line) continue

    if (activeEntity) {
      if (line === '}') {
        activeEntity = null
      } else {
        const parts = line.split(/\s+/)
        if (parts.length >= 2) {
          activeEntity.fields.push({
            type: parts[0],
            name: parts[1],
            key: parts.slice(2).join(' ')
          })
        }
      }
      continue
    }

    const blockStart = line.match(/^([A-Za-z0-9_-]+)\s*\{$/)
    if (blockStart) {
      activeEntity = ensureEntity(blockStart[1])
      continue
    }

    const relMatch = line.match(/^([A-Za-z0-9_-]+)\s+([|o}][|o{.]--[|o{.]?[|o{])\s+([A-Za-z0-9_-]+)\s*:\s*(.+)$/)
    if (relMatch) {
      ensureEntity(relMatch[1])
      ensureEntity(relMatch[3])
      relations.push({
        from: relMatch[1],
        card: relMatch[2],
        to: relMatch[3],
        label: stripQuotes(relMatch[4].trim())
      })
    }
  }

  const entityCards = [...entities.values()]
    .map((ent) => {
      const fieldsHtml = ent.fields.length
        ? `<div style="border-top:1px solid #efeff2;padding-top:5px;display:flex;flex-direction:column;gap:2px;">${ent.fields
            .slice(0, 12)
            .map(
              (f) =>
                `<div style="display:flex;justify-content:space-between;gap:8px;font-size:11px;font-family:var(--mono,monospace);"><span style="color:#131316;">${escapeHtml(f.name)}</span><span style="color:#7a7b8c;">${escapeHtml(f.type)}${f.key ? ' · ' + escapeHtml(f.key) : ''}</span></div>`
            )
            .join('')}</div>`
        : ''
      return `<div style="background:#fff;border:1.5px solid #d4d4dc;border-radius:8px;padding:8px 10px;min-width:160px;flex:1 1 180px;"><div style="font-size:12px;font-weight:700;color:#5a3ad6;margin-bottom:${ent.fields.length ? '5px' : '0'};">${escapeHtml(ent.name)}</div>${fieldsHtml}</div>`
    })
    .join('')

  const relRows = relations
    .map(
      (r) =>
        `<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:5px 8px;background:#fff;border:1px solid #e6e6ea;border-radius:6px;font-size:11.5px;"><strong>${escapeHtml(r.from)}</strong><span style="font-family:var(--mono,monospace);font-size:11px;color:#6c47ff;background:#f1edff;padding:1px 5px;border-radius:4px;">${escapeHtml(r.card)}</span><strong>${escapeHtml(r.to)}</strong><span style="color:#5e5f6e;">· ${escapeHtml(r.label)}</span></div>`
    )
    .join('')

  const bodyHtml = `<div style="display:flex;flex-direction:column;gap:10px;"><div style="display:flex;flex-wrap:wrap;gap:8px;">${entityCards}</div>${relRows ? `<div style="display:flex;flex-direction:column;gap:4px;">${relRows}</div>` : ''}</div>`

  return wrapMermaidCard({
    badge: 'ER Diagram',
    meta: `${entities.size} entities · ${relations.length} relationships`,
    bodyHtml,
    rawSource
  })
}

/**
 * Renders a Gantt roadmap diagram into clean section/task rows.
 */
function renderGanttHtml(lines, rawSource) {
  let title = ''
  const sections = []
  let current = { name: 'Timeline', tasks: [] }

  for (const raw of lines.slice(1)) {
    const line = raw.replace(/\r$/, '').replace(/%%.*$/, '').trim()
    if (!line || /^(dateFormat|axisFormat|excludes|todayMarker)/i.test(line)) continue
    const tMatch = line.match(/^title\s+(.+)$/i)
    if (tMatch) {
      title = tMatch[1].trim()
      continue
    }
    const sMatch = line.match(/^section\s+(.+)$/i)
    if (sMatch) {
      if (current.tasks.length > 0) sections.push(current)
      current = { name: sMatch[1].trim(), tasks: [] }
      continue
    }
    const taskMatch = line.match(/^([^:]+):\s*(.+)$/)
    if (taskMatch) {
      current.tasks.push({ name: taskMatch[1].trim(), spec: taskMatch[2].trim() })
    }
  }
  if (current.tasks.length > 0) sections.push(current)

  const sectionsHtml = sections
    .map(
      (sec) =>
        `<div style="background:#fff;border:1px solid #e6e6ea;border-radius:8px;padding:8px 10px;"><div style="font-size:11.5px;font-weight:700;color:#5a3ad6;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.04em;">${escapeHtml(sec.name)}</div><div style="display:flex;flex-direction:column;gap:4px;">${sec.tasks
          .map(
            (t) =>
              `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:4px 8px;background:#f7f7fb;border-left:3px solid #6c47ff;border-radius:4px;font-size:12px;"><span style="font-weight:600;color:#131316;">${escapeHtml(t.name)}</span><span style="font-size:11px;color:#5e5f6e;font-family:var(--mono,monospace);">${escapeHtml(t.spec)}</span></div>`
          )
          .join('')}</div></div>`
    )
    .join('')

  const bodyHtml = `<div style="display:flex;flex-direction:column;gap:8px;">${title ? `<div style="font-size:12.5px;font-weight:700;color:#131316;">${escapeHtml(title)}</div>` : ''}${sectionsHtml}</div>`

  return wrapMermaidCard({
    badge: 'Gantt Roadmap',
    meta: `${sections.length} sections`,
    bodyHtml,
    rawSource
  })
}

/**
 * Wraps diagram body HTML in the standard `.wb-mermaid-card` shell with header + raw source details.
 */
function wrapMermaidCard({ badge, meta, bodyHtml, rawSource, openRaw = false }) {
  const safeBadge = escapeHtml(badge)
  const safeMeta = meta ? `<span style="font-size:11px;color:#7a7b8c;">${escapeHtml(meta)}</span>` : ''
  const safeSource = escapeHtml(String(rawSource ?? '').trim())

  return [
    '<div class="wb-mermaid-card" style="margin:0.9rem 0;border:1px solid #e6e6ea;border-radius:10px;background:#fafafb;overflow:hidden;box-shadow:0 1px 2px rgba(19,19,22,0.04);">',
    '<div class="wb-mermaid-header" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding:8px 12px;background:#ffffff;border-bottom:1px solid #efeff2;">',
    '<div style="display:flex;align-items:center;gap:8px;">',
    '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="1.5" y="2" width="5" height="4" rx="1" stroke="#6c47ff" stroke-width="1.4"/><rect x="9.5" y="2" width="5" height="4" rx="1" stroke="#6c47ff" stroke-width="1.4"/><rect x="5.5" y="10" width="5" height="4" rx="1" stroke="#6c47ff" stroke-width="1.4"/><path d="M4 6v2h8V6M8 8v2" stroke="#6c47ff" stroke-width="1.3"/></svg>',
    '<span style="font-size:12px;font-weight:700;color:#131316;">Architecture Diagram</span>',
    safeMeta,
    '</div>',
    `<span class="wb-mermaid-badge" style="font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;background:#f1edff;color:#6c47ff;border:1px solid #ddd6fe;">${safeBadge}</span>`,
    '</div>',
    `<div class="wb-mermaid-body" style="padding:12px;">${bodyHtml}</div>`,
    `<details class="wb-mermaid-raw"${openRaw ? ' open' : ''} style="border-top:1px solid #efeff2;background:#ffffff;">`,
    '<summary style="padding:7px 12px;font-size:11.5px;font-weight:600;color:#5e5f6e;cursor:pointer;user-select:none;">View Mermaid source</summary>',
    `<pre class="wb-code" style="margin:0;border-radius:0;"><code>${safeSource}</code></pre>`,
    '</details>',
    '</div>'
  ].join('')
}

/**
 * Pure JS function that converts a Mermaid diagram string (`flowchart`, `graph`,
 * `sequenceDiagram`, plus `stateDiagram-v2`, `erDiagram`, `gantt`) into clean,
 * XSS-safe inline HTML+SVG suitable for `dangerouslySetInnerHTML`.
 */
export function renderMermaidToSvgHtml(source) {
  const raw = String(source ?? '').trim()
  if (!raw) {
    return wrapMermaidCard({
      badge: 'Diagram',
      meta: 'Empty',
      bodyHtml: '<div style="font-size:12px;color:#5e5f6e;">Empty Mermaid diagram block.</div>',
      rawSource: ''
    })
  }

  const lines = raw.split('\n')
  const firstNonComment =
    lines.find((l) => {
      const t = l.trim()
      return t && !t.startsWith('%%')
    }) || ''
  const header = firstNonComment.trim()

  if (/^(?:flowchart|graph)\b/i.test(header)) {
    return renderFlowchartHtml(lines, raw, /^graph\b/i.test(header) ? 'Flowchart' : 'Flowchart')
  }

  if (/^sequenceDiagram\b/i.test(header)) {
    return renderSequenceHtml(lines, raw)
  }

  if (/^stateDiagram(?:-v2)?\b/i.test(header)) {
    return renderStateDiagramHtml(lines, raw)
  }

  if (/^erDiagram\b/i.test(header)) {
    return renderErDiagramHtml(lines, raw)
  }

  if (/^gantt\b/i.test(header)) {
    return renderGanttHtml(lines, raw)
  }

  return wrapMermaidCard({
    badge: 'Diagram',
    meta: '',
    bodyHtml:
      '<div style="font-size:12.5px;color:#5e5f6e;">Visual preview is available for flowcharts, sequence, state, ER, and Gantt diagrams. Raw Mermaid source is shown below.</div>',
    rawSource: raw,
    openRaw: true
  })
}

/**
 * React component wrapper around `renderMermaidToSvgHtml`.
 */
export function MermaidBlock({ source, className = '' }) {
  const html = useMemo(() => renderMermaidToSvgHtml(source), [source])
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />
}

export default MermaidBlock
