import { createContext, useContext } from 'react'
import { NavLink, Route, Routes } from 'react-router-dom'
import { useData, useLocal } from './data'
import Browse from './pages/Browse'
import Detail from './pages/Detail'
import Compare from './pages/Compare'
import MyList from './pages/MyList'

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
  const link = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-1 rounded ${isActive ? 'bg-white text-blue-800' : 'text-white hover:bg-blue-700'}`
  return (
    <div className="min-h-screen">
      <header className="bg-blue-800 text-white">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-4 flex-wrap">
          <span className="font-bold text-lg">myUni</span>
          <nav className="flex gap-2 text-sm">
            <NavLink to="/" end className={link}>Browse</NavLink>
            <NavLink to="/compare" className={link}>Compare ({compare.length})</NavLink>
            <NavLink to="/my-list" className={link}>My list ({list.length})</NavLink>
          </nav>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 py-6">
        {error && <p className="text-red-700">Failed to load data: {error}</p>}
        {!data && !error && <p>Loading…</p>}
        {data && (
          <C.Provider value={{ ...data, list, compare, toggleList: toggle(setList, 200), toggleCompare: toggle(setCompare, 4) }}>
            <Routes>
              <Route path="/" element={<Browse />} />
              <Route path="/u/:id" element={<Detail />} />
              <Route path="/compare" element={<Compare />} />
              <Route path="/my-list" element={<MyList />} />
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
