import { useState } from 'react'
import type { Project } from './data/profile'
import { profile, skills, projects, socialLinks } from './data/profile'
import type { Theme } from './components/Header/Header'
import Header from './components/Header/Header'
import ProfileSection from './components/Profile/Profile'
import Skills from './components/Skills/Skills'
import Projects from './components/Projects/Projects'
import './App.css'

function App() {
  const [theme, setTheme] = useState<Theme>('dark')
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)

  function toggleTheme() {
    setTheme((current) => (current === 'light' ? 'dark' : 'light'))
  }

  function handleSelectProject(project: Project) {
    setSelectedProjectId(project.id)
  }

  return (
    <div className="app" data-theme={theme}>
      <Header theme={theme} onToggleTheme={toggleTheme} />
      <main className="app__content">
        <ProfileSection profile={profile} links={socialLinks} />
        <Skills skills={skills} />
        <Projects
          projects={projects}
          selectedProjectId={selectedProjectId}
          onSelectProject={handleSelectProject}
        />
      </main>
    </div>
  )
}

export default App
