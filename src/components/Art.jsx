// Rendered artwork (transparent WebP). Width and height reserve space before each image loads.
import garland from '../assets/garland.webp'
import chandelier from '../assets/chandelier.webp'
import table from '../assets/table.webp'
import branch from '../assets/branch.webp'
import urn from '../assets/urn.webp'

const art = (src, width, height, loading) => () => <img className="art" src={src} width={width} height={height} loading={loading} alt="" draggable="false" />

export const Garland = art(garland, 1520, 460)
export const Chandelier = art(chandelier, 520, 620)
export const Table = art(table, 1280, 760)
export const Branch = art(branch, 448, 448, 'lazy')
export const Urn = art(urn, 368, 528, 'lazy')

// Fetched while the envelope is still closed, so the reveal never shows gaps.
export const preload = () => [garland, chandelier, table].forEach((src) => { new Image().src = src })
