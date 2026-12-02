const CONNECTORS = new Set(['of', 'di', 'de', 'the', 'and'])

/** Монограмма для герба вуза: «Technical University of Munich» → «TUM»,
 *  «New York University» → «NYU», «Politecnico di Milano» → «PM». */
export function monogram(name: string): string {
  return name
    .split(/\s+/)
    .filter(w => w && !CONNECTORS.has(w.toLowerCase()))
    .slice(0, 3)
    .map(w => w[0].toUpperCase())
    .join('')
}
