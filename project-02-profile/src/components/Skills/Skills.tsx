import type { Skill } from '../../data/profile'
import SkillItem from './Skill'

export interface SkillsProps {
  skills: Skill[]
}

function Skills({ skills }: SkillsProps) {
  return (
    <section className="skills" aria-labelledby="skills-title">
      <h2 id="skills-title">Skills</h2>
      <ul className="skills__list">
        {skills.map((skill) => (
          <SkillItem key={skill.id} skill={skill} />
        ))}
      </ul>
    </section>
  )
}

export default Skills
