import type { Profile, SocialLink } from '../../data/profile'
import Avatar from './Avatar'
import Bio from './Bio'
import SocialLinks from './SocialLinks'

export interface ProfileSectionProps {
  profile: Profile
  links: SocialLink[]
}

function ProfileSection({ profile, links }: ProfileSectionProps) {
  return (
    <section className="profile-section" aria-label="Profile">
      <Avatar name={profile.name} />
      <Bio profile={profile} />
      <SocialLinks links={links} />
    </section>
  )
}

export default ProfileSection
