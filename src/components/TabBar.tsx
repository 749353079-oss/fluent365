import { NavLink } from 'react-router'
import { Home, BookOpen, Layers, Map, User } from 'lucide-react'

const tabs = [
  { to: '/', label: '今日', icon: Home },
  { to: '/scenarios', label: '情景', icon: BookOpen },
  { to: '/words', label: '单词', icon: Layers },
  { to: '/path', label: '课表', icon: Map },
  { to: '/me', label: '我的', icon: User },
]

export default function TabBar() {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 border-t bg-card/95 backdrop-blur safe-bottom">
      <div className="mx-auto flex max-w-md">
        {tabs.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-0.5 py-2 pt-2.5 text-[11px] font-medium transition-colors duration-150 ${
                isActive ? 'text-primary' : 'text-muted-foreground'
              }`
            }
          >
            <Icon className="h-5 w-5" strokeWidth={2.2} />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
