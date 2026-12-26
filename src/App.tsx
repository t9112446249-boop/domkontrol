import { lazy, Suspense, useEffect } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { Toasts } from './components/ui/Toasts'
import { BotPage } from './pages/BotPage'
import { Dashboard } from './pages/Dashboard'
import { Landing } from './pages/Landing'
import { Login } from './pages/Login'
import { startSimulation } from './store/simulation'

// Страницы с графиками грузятся отдельно, чтобы лендинг открывался быстрее.
const Heating = lazy(() => import('./pages/Heating'))
const Meters = lazy(() => import('./pages/Meters'))
const Analytics = lazy(() => import('./pages/Analytics'))
const Leak = lazy(() => import('./pages/Leak'))
const Safety = lazy(() => import('./pages/Safety'))
const Scenarios = lazy(() => import('./pages/Scenarios'))
const Devices = lazy(() => import('./pages/Devices'))
const Family = lazy(() => import('./pages/Family'))
const Uk = lazy(() => import('./pages/Uk'))

export function App() {
  useEffect(startSimulation, [])
  return (
    // HashRouter: на GitHub Pages обновление любой страницы не даёт 404.
    <HashRouter>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/app" element={<AppLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="leak" element={<Leak />} />
            <Route path="heating" element={<Heating />} />
            <Route path="safety" element={<Safety />} />
            <Route path="meters" element={<Meters />} />
            <Route path="scenarios" element={<Scenarios />} />
            <Route path="devices" element={<Devices />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="family" element={<Family />} />
            <Route path="bot" element={<BotPage />} />
          </Route>
          <Route path="/uk" element={<Uk />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <Toasts />
    </HashRouter>
  )
}
