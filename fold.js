// Treat paths as opaque keys. Normalization depends on the destination server.
function fold(input) {
  const edges = new Map()
  const errors = []
  let duplicates = 0

  input.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim()
    if (!line || line.startsWith('#')) return
    const parts = line.split(/\s+/)
    const [from, to] = parts
    if (parts.length !== 2 || parts.some(p => !/^\/(?!\/)[^?#\\\s]*$/.test(p))) {
      errors.push('Line ' + (i + 1) + ': expected two paths, e.g. /old /new')
      return
    }
    const prev = edges.get(from)
    if (!prev) edges.set(from, { to, row: i + 1 })
    else if (prev.to === to) duplicates++
    else errors.push('Lines ' + prev.row + ', ' + (i + 1) + ': conflicting targets for ' + from)
  })

  // Cache each terminal path, including null for routes leading into a cycle.
  const ends = new Map()
  for (const start of edges.keys()) {
    if (ends.has(start)) continue
    const trail = new Map()
    let path = start
    while (edges.has(path) && !ends.has(path) && !trail.has(path)) {
      trail.set(path, trail.size)
      path = edges.get(path).to
    }
    let end = ends.has(path) ? ends.get(path) : path
    if (trail.has(path)) {
      const loop = [...trail.keys()].slice(trail.get(path))
      const rows = loop.map(key => edges.get(key).row)
      errors.push('Loop (line ' + rows.join(', ') + '): ' + [...loop, path].join(' → '))
      end = null
    }
    for (const key of trail.keys()) ends.set(key, end)
  }

  const rules = []
  let shortened = 0
  if (!errors.length) {
    for (const [from, edge] of edges) {
      const end = ends.get(from)
      if (end !== edge.to) shortened++
      rules.push(from + '\t' + end)
    }
  }
  return { rules, shortened, duplicates, errors }
}

if (typeof module !== 'undefined') module.exports = fold
