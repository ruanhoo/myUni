import { createContext, useContext } from 'react'
import { useEffect, useState } from 'react'
import { Link, NavLink, Route, Routes } from 'react-router-dom'
import { burst } from './fx'
import { Sprite } from './pixel'
import { useData, useLocal } from './data'
import Browse from './pages/Browse'
import Detail from './pages/Detail'
import Compare from './pages/Compare'
import MyList from './pages/MyList'
import Quiz from './pages/Quiz'
import Match from './pages/Match'
import Growth from './pages/Growth'
import Share from './pages/Share'

type Ctx = NonNullable<ReturnType<typeof useData>['data']> & {
  list: number[]; toggleList: (id: number) => void
  compare: number[]; toggleCompare: (id: number) => void
}
const C = createContext<Ctx | null>(null)
export const useApp = () => useContext(C)!

export default function App() {
  const { data, error } = useData()
  const [list, setList] = useLocal<number[]>('list', [])
  const [compare, setCompare] = useLocal<number[]>('compare', [])
  const toggle = (set: typeof setList, max: number) => (id: number) =>
    set((l) => (l.includes(id) ? l.filter((x) => x !== id) : l.length >= max ? l : [...l, id]))
  const [bump, setBump] = useState(0)
  useEffect(() => { if (bump) { const t = setTimeout(() => setBump(0), 450); return () => clearTimeout(t) } }, [bump])
  const link = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-1 rounded ${isActive ? 'bg-white text-blue-800' : 'text-white hover:bg-blue-700'}`
  return (
    <div className="min-h-screen">
      <div className="sky" aria-hidden><i className="sun" /><i className="cloud c1" /><i className="cloud c2" /><i className="cloud c3" /></div>
      <header className="bg-blue-800 text-white">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4 flex-wrap">
          <Link to="/" title="Back to home" className="logo font-bold text-lg flex items-center gap-2"><Sprite name="creeper" size={28} className="bob" /><span className="font-bold">myUni</span></Link>
          <nav className="flex gap-2 text-sm">
            <NavLink to="/" end className={link}><Sprite name="grass" size={16} className="nav-ic" /> Browse</NavLink>
            <NavLink to="/compare" className={link}><Sprite name="sword" size={16} className="nav-ic" /> Compare ({compare.length})</NavLink>
            <NavLink to="/growth" className={link}><Sprite name="heart" size={16} className="nav-ic" /> Growth</NavLink>
            <NavLink to="/match" className={link}><Sprite name="pickaxe" size={16} className="nav-ic" /> Major quiz</NavLink>
            <NavLink to="/quiz" className={link}><Sprite name="orb" size={16} className="nav-ic" /> Games</NavLink>
            <NavLink to="/my-list" className={(s) => `${link(s)} ${bump ? 'pop' : ''}`}><Sprite name="chest" size={16} className="nav-ic" /> My list ({list.length})</NavLink>
          </nav>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 py-6 page-in">
        {error && <p className="text-red-700">Failed to load data: {error}</p>}
        {!data && !error && <p className="flex items-center gap-3"><Sprite name="orb" size={24} className="spin" /> Mining data…</p>}
        {data && (
          <C.Provider value={{ ...data, list, compare, toggleList: (id: number) => { if (!list.includes(id)) { burst(); setBump(1) } toggle(setList, 200)(id) }, toggleCompare: toggle(setCompare, 4) }}>
            <Routes>
              <Route path="/" element={<Browse />} />
              <Route path="/u/:id" element={<Detail />} />
              <Route path="/compare" element={<Compare />} />
              <Route path="/my-list" element={<MyList />} />
              <Route path="/quiz" element={<Quiz />} />
              <Route path="/match" element={<Match />} />
              <Route path="/growth" element={<Growth />} />
              <Route path="/share" element={<Share />} />
            </Routes>
          </C.Provider>
        )}
      </main>
      <footer className="max-w-6xl mx-auto px-4 pb-8 text-xs text-slate-500">
        Statistics: U.S. Dept. of Education College Scorecard. Deadlines and rankings are community-curated and may be
        out of date — always verify on each school's official admissions site. Not affiliated with any university.
      </footer>
    </div>
  )
}
