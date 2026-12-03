import { useEffect, useState } from 'react'
import { Routes, Route, Outlet, useLocation } from 'react-router'
import { ProgressProvider } from './lib/progress'
import TabBar from './components/TabBar'
import Onboarding from './components/Onboarding'
import Home from './pages/Home'
import Scenarios from './pages/Scenarios'
import ScenarioDetail from './pages/ScenarioDetail'
import Words from './pages/Words'
import WordSession from './pages/WordSession'
import Path from './pages/Path'
import Me from './pages/Me'
import Tutor from './pages/Tutor'

function WithTabs() {
  return (
    <>
      <Outlet />
      <TabBar />
    </>
  )
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function OnboardingGate() {
  const [show, setShow] = useState(() => {
    try {
      return !localStorage.getItem('fluent365-onboarded')
    } catch {
      return false
    }
  })
  if (!show) return null
  return <Onboarding onDone={() => setShow(false)} />
}

export default function App() {
  return (
    <ProgressProvider>
      <ScrollToTop />
      <OnboardingGate />
      <Routes>
        <Route element={<WithTabs />}>
          <Route path="/" element={<Home />} />
          <Route path="/scenarios" element={<Scenarios />} />
          <Route path="/words" element={<Words />} />
          <Route path="/path" element={<Path />} />
          <Route path="/me" element={<Me />} />
        </Route>
        <Route path="/scenarios/:id" element={<ScenarioDetail />} />
        <Route path="/words/session" element={<WordSession />} />
        <Route path="/tutor" element={<Tutor />} />
      </Routes>
    </ProgressProvider>
  )
}
