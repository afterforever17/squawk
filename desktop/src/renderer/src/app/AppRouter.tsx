import { HashRouter, Routes, Route } from 'react-router'
import { AppShell } from './AppShell'
import { HomePage } from './HomePage'
import { WipPage } from './Wip'
import { LinkSteamPage } from '@/steam/LinkSteamPage'
import { ImportPage } from '@renderer/import/ImportPage'
import { LibraryPage } from '@renderer/library/LibraryPage'
import { AchievementsPage } from '@/achievements/AchievementsPage'
import { GameAchievementsPage } from '@/achievements/GameAchievementsPage'
import { PersonalizationFlow } from '@renderer/personalization/PersonalizationFlow'

export function AppRouter() {
  return (
    <HashRouter>
      <Routes>
        <Route path="personalize" element={<PersonalizationFlow />} />
        <Route element={<AppShell />}>
          <Route index element={<HomePage />} />
          <Route path="link-steam" element={<LinkSteamPage />} />
          <Route path="import" element={<ImportPage />} />
          <Route path="library" element={<LibraryPage />} />
          <Route path="library/:appId" element={<GameAchievementsPage />} />
          <Route path="achievements" element={<AchievementsPage />} />
          <Route
            path="badges"
            element={<WipPage quote="The badges are still drying at the print shop." />}
          />
          <Route
            path="tech-trees"
            element={<WipPage quote="This tree refuses to grow on demand." />}
          />
          <Route
            path="events"
            element={<WipPage quote="This event has been postponed into next semester." />}
          />
          <Route
            path="extensions"
            element={<WipPage quote="Sorry, this page was procrastinated into oblivion." />}
          />
          <Route
            path="admin"
            element={<WipPage quote="Access granted. The content, however, has fled." />}
          />
          <Route path="*" element={<WipPage quote="This page wandered off the map." />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
