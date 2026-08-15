import type { Skill as SkillData } from '../../data/profile'

export interface SkillProps {
  skill: SkillData
}

function Skill({ skill }: SkillProps) {
  const levelClass = `skill__level skill__level--${skill.level}`

  return (
    <li className="skill">
      <span className="skill__name">{skill.name}</span>
      <span className={levelClass}>{skill.level}</span>
    </li>
  )
}

export default Skill
