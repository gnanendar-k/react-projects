import './artwork.css'

interface ArtworkProps {
  /** Hue (0-360) for the deterministic gradient. */
  hue: number
  label: string
  size?: 'small' | 'large'
}

/** Decorative artwork: an offline-safe gradient generated from a product hue. */
function Artwork({ hue, label, size = 'small' }: ArtworkProps) {
  return (
    <span
      className={`artwork artwork--${size}`}
      style={{
        background: `linear-gradient(135deg, hsl(${hue} 70% 55%), hsl(${(hue + 50) % 360} 80% 38%))`,
      }}
      aria-label={label}
      role="img"
    >
      <span className="artwork__initial">{label.charAt(0)}</span>
    </span>
  )
}

export default Artwork
