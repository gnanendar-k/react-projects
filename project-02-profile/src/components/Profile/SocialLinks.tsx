import type { SocialLink } from '../../data/profile'

export interface SocialLinksProps {
  links: SocialLink[]
}

function SocialLinks({ links }: SocialLinksProps) {
  return (
    <ul className="social-links">
      {links.map((link) => (
        <li key={link.id} className="social-links__item">
          <a href={link.href} className="social-links__link">
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  )
}

export default SocialLinks
