import type { Project } from '../../data/profile'

export interface ProjectCardProps {
  project: Project
  selected: boolean
  onSelect: (project: Project) => void
}

function ProjectCard({ project, selected, onSelect }: ProjectCardProps) {
  return (
    <button
      type="button"
      className={`project-card${selected ? ' project-card--selected' : ''}`}
      aria-pressed={selected}
      onClick={() => onSelect(project)}
    >
      <div className="project-card__top">
        <h3 className="project-card__name">{project.name}</h3>
        {selected && <span className="project-card__badge">Selected</span>}
      </div>
      <p className="project-card__description">{project.description}</p>
      <ul className="project-card__tags">
        {project.tags.map((tag) => (
          <li key={tag} className="project-card__tag">
            {tag}
          </li>
        ))}
      </ul>
    </button>
  )
}

export default ProjectCard
