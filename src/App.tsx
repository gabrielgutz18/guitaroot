import { useState } from 'react'
import Layout from '@/app/layout'
import { TooltipProvider } from '@/components/ui/tooltip'
import type { Page } from '@/lib/pages'
import { TECHNIQUES } from '@/lib/techniques'
import { ChordLibraryPage } from '@/pages/chord-library'
import { ChordsPage } from '@/pages/chords'
import { FingerExercisesPage } from '@/pages/finger-exercises'
import { HomePage } from '@/pages/home'
import { PedalPage } from '@/pages/pedal'
import { PlayAlongPage } from '@/pages/play-along'
import { ReadingPage } from '@/pages/reading'
import { RoutinePage } from '@/pages/routine'
import { ScalesPage } from '@/pages/scales'
import { SongsPage } from '@/pages/songs'
import { TechniquesPage } from '@/pages/techniques'
import { TunerPage } from '@/pages/tuner'

function App() {
  const [page, setPage] = useState<Page>('home')

  return (
    <TooltipProvider>
      <Layout page={page} onSelect={setPage}>
        {page === 'home' && <HomePage onSelect={setPage} />}
        {page === 'chords-basic' && <ChordsPage key={page} type="basic" />}
        {page === 'chords-barre' && <ChordsPage key={page} type="barre" />}
        {page === 'chords-library' && <ChordLibraryPage />}
        {page === 'scale-minor' && <ScalesPage key={page} type="minor" />}
        {page === 'scale-major' && <ScalesPage key={page} type="major" />}
        {page === 'techniques' && <TechniquesPage onSelect={setPage} />}
        {TECHNIQUES.map(({ id }) => page === `techniques-${id}` && (
          <TechniquesPage key={id} id={id} onSelect={setPage} />
        ))}
        {page === 'routine' && <RoutinePage />}
        {page === 'play-along' && <PlayAlongPage />}
        {page === 'finger-exercises' && <FingerExercisesPage />}
        {page === 'tuner' && <TunerPage />}
        {page === 'songs' && <SongsPage />}
        {page === 'pedal' && <PedalPage />}
        {page === 'lesson-reading' && <ReadingPage onSelect={setPage} />}
      </Layout>
    </TooltipProvider>
  )
}

export default App
