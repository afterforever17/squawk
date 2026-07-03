import { HashRouter, Routes, Route } from 'react-router'
import { AppShell } from './AppShell'
import { WipPage } from './Wip'
import { LinkSteamPage } from '@/steam/LinkSteamPage'
import { ImportPage } from '@renderer/import/ImportPage'
import { LibraryPage } from '@renderer/library/LibraryPage'
import { AchievementsPage } from '@/achievements/AchievementsPage'
import { BadgesPage } from '@renderer/badges/BadgesPage'
import { GameAchievementsPage } from '@/achievements/GameAchievementsPage'
import { HomePage } from '@/home/HomePage'
import { EventsPage } from '@/events/EventsPage'
import { AdminPage } from '@/admin/AdminPage'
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
          <Route path="badges" element={<BadgesPage />} />
          <Route
            path="tech-trees"
            element={<WipPage quote="This tree refuses to grow on demand." />}
          />
          <Route path="events" element={<EventsPage />} />
          <Route
            path="extensions"
            element={<WipPage quote="Sorry, this page was procrastinated into oblivion." />}
          />
          <Route path="admin" element={<AdminPage />} />
          <Route path="*" element={<WipPage quote="This page wandered off the map." />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
