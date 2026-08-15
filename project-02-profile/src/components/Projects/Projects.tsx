import type { Project } from '../../data/profile'
import ProjectCard from './ProjectCard'

export interface ProjectsProps {
  projects: Project[]
  selectedProjectId: string | null
  onSelectProject: (project: Project) => void
}

function Projects({ projects, selectedProjectId, onSelectProject }: ProjectsProps) {
  return (
    <section className="projects" aria-labelledby="projects-title">
      <h2 id="projects-title">Projects</h2>
      <div className="projects__grid">
        {projects.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            selected={project.id === selectedProjectId}
            onSelect={onSelectProject}
          />
        ))}
      </div>
    </section>
  )
}

export default Projects
