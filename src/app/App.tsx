import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { MainLayout } from './MainLayout'
import { DashboardPage } from '../features/dashboard/DashboardPage'
import { PlaceholderPage } from '../features/placeholders/PlaceholderPage'

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<DashboardPage />} />
          <Route
            path="paths"
            element={
              <PlaceholderPage
                title="Paths"
                description="Learning paths and the next lesson flow will live here in a future stage."
              />
            }
          />
          <Route
            path="library"
            element={
              <PlaceholderPage
                title="Library"
                description="The integrated library of books, courses and docs will live here in a future stage."
              />
            }
          />
          <Route
            path="notes"
            element={
              <PlaceholderPage
                title="Notes"
                description="Study notes and annotations will live here in a future stage."
              />
            }
          />
          <Route
            path="settings"
            element={
              <PlaceholderPage
                title="Settings"
                description="Application preferences will live here in a future stage."
              />
            }
          />
          <Route
            path="*"
            element={
              <PlaceholderPage
                title="Page not found"
                description="This route does not exist yet."
              />
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
