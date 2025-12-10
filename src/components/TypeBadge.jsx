import { getTypeColor } from '../utils/format'

export default function TypeBadge({ type }) {
  const backgroundColor = getTypeColor(type)

  return (
    <span className="type-badge" style={{ backgroundColor }}>
      {type.toUpperCase()}
    </span>
  )
}
