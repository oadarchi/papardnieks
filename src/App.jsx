import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import Play from './pages/Play'
import Task from './pages/Task'
import Leaderboard from './pages/Leaderboard'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/play/:token" element={<Play />} />
        <Route path="/play/:token/:taskId" element={<Task />} />
        <Route path="/leaderboard/:gameId" element={<Leaderboard />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  )
}

function Home() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <div>
        <h1 className="font-display text-5xl font-extrabold text-grass">Papaznieks</h1>
        <p className="mt-2 text-white/60">Komandu spēle āra pasākumiem</p>
      </div>
      <div className="space-y-2 text-sm text-white/50">
        <p>Atver komandas saiti, lai spēlētu:</p>
        <Link to="/play/token-ozoli-test" className="block text-grass underline">
          /play/token-ozoli-test
        </Link>
        <Link
          to="/leaderboard/11111111-0000-0000-0000-000000000001"
          className="block text-fire underline"
        >
          /leaderboard/…001 (tops)
        </Link>
      </div>
    </div>
  )
}
