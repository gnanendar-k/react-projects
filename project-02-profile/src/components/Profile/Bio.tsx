import type { Profile } from '../../data/profile'

export interface BioProps {
  profile: Profile
}

function Bio({ profile }: BioProps) {
  return (
    <div className="bio">
      <h1 className="bio__name">{profile.name}</h1>
      <p className="bio__title">
        {profile.title} · {profile.location}
      </p>
      <p className="bio__text">{profile.bio}</p>
    </div>
  )
}

export default Bio
