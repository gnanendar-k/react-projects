export interface AvatarProps {
  name: string
}

function Avatar({ name }: AvatarProps) {
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .filter(Boolean)
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <span className="avatar" role="img" aria-label={`Avatar of ${name}`}>
      {initials}
    </span>
  )
}

export default Avatar
