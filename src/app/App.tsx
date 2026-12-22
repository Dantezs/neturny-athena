import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { MainLayout } from './MainLayout'
import { DashboardPage } from '../features/dashboard/DashboardPage'

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<DashboardPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
