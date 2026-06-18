import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import Play from './pages/Play'
import Task from './pages/Task'
import Leaderboard from './pages/Leaderboard'
import Admin from './pages/Admin'
import AdminGame from './pages/AdminGame'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/play/:token" element={<Play />} />
        <Route path="/play/:token/:taskId" element={<Task />} />
        <Route path="/leaderboard/:gameId" element={<Leaderboard />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/admin/:gameId" element={<AdminGame />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  )
}

function Home() {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-night px-6 py-12 text-center">
      {/* Fona mirdzums */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 30% 70%, rgba(180,80,20,0.12) 0%, transparent 55%), radial-gradient(ellipse at 70% 20%, rgba(40,90,50,0.1) 0%, transparent 50%)',
        }}
      />
      {/* Rūnas */}
      <div
        className="pointer-events-none absolute -left-5 -top-8 select-none font-display"
        style={{ color: 'rgba(180,140,60,0.07)', fontSize: '8rem' }}
      >
        ᛜ
      </div>
      <div
        className="pointer-events-none absolute -bottom-5 -right-3 select-none font-display"
        style={{ color: 'rgba(180,140,60,0.07)', fontSize: '6rem' }}
      >
        ᚠᚹᛉ
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-4">
          <div className="ornament-line" />
          <span style={{ color: 'rgba(200,160,70,0.6)' }}>❦</span>
          <div className="ornament-line r" />
        </div>

        <div
          className="mb-4 font-display text-[0.65rem] uppercase"
          style={{ letterSpacing: '0.35em', color: 'rgba(200,160,60,0.6)' }}
        >
          Jāņu nakts piedzīvojums
        </div>

        <h1
          className="font-display text-6xl font-medium leading-none"
          style={{ color: '#f0e8d0', letterSpacing: '0.08em', textShadow: '0 0 60px rgba(200,140,40,0.3)' }}
        >
          PAPAZ<span className="text-ember">NIEKS</span>
        </h1>

        <div
          className="mx-auto my-6 h-0.5 w-16"
          style={{ background: 'linear-gradient(to right, transparent, #e0922a, transparent)' }}
        />

        <p className="mb-8 font-fell text-lg italic" style={{ color: 'rgba(220,200,160,0.65)' }}>
          Komandu spēle āra pasākumiem.
          <br />
          Pildi uzdevumus, krāj punktus, atrodi papardes ziedu.
        </p>

        <div className="space-y-2 font-body text-sm" style={{ color: 'rgba(180,160,120,0.7)' }}>
          <p className="mb-3 uppercase tracking-widest text-[0.65rem]">Testa saites</p>
          <Link
            to="/play/token-ozoli-test"
            className="block font-display text-ember underline-offset-4 hover:underline"
          >
            /play/token-ozoli-test
          </Link>
          <Link
            to="/leaderboard/11111111-0000-0000-0000-000000000001"
            className="block font-display text-leaf2 underline-offset-4 hover:underline"
          >
            /leaderboard/…001 (tops)
          </Link>
          <Link
            to="/admin"
            className="mt-4 inline-block font-display text-[0.7rem] uppercase tracking-widest opacity-50 hover:opacity-90"
          >
            ⚙ Admin
          </Link>
        </div>
      </div>
    </div>
  )
}
