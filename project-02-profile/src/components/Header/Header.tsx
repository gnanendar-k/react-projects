export type Theme = 'light' | 'dark'

export interface HeaderProps {
  theme: Theme
  onToggleTheme: () => void
}

function Header({ theme, onToggleTheme }: HeaderProps) {
  return (
    <header className="header">
      <span className="header__brand">Developer Profile</span>
      <button type="button" className="header__theme-toggle" onClick={onToggleTheme}>
        {theme === 'light' ? 'Switch to dark' : 'Switch to light'}
      </button>
    </header>
  )
}

export default Header
