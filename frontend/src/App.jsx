import { useEffect, useMemo, useRef, useState } from 'react'
import { BrowserRouter, Link, Navigate, NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock3,
  ClipboardList,
  Edit,
  FileText,
  Gauge,
  GraduationCap,
  Layers3,
  LayoutDashboard,
  LogOut,
  Plus,
  Target,
  Trash2,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

function App() {
  return (
    <BrowserRouter>
      <Shell />
    </BrowserRouter>
  )
}

function Shell() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('access')))

  useEffect(() => {
    if (!localStorage.getItem('access')) return
    api.get('/auth/me/')
      .then((res) => setUser(res.data))
      .catch(() => localStorage.removeItem('access'))
      .finally(() => setLoading(false))
  }, [])

  const logout = () => {
    localStorage.removeItem('access')
    localStorage.removeItem('refresh')
    setUser(null)
  }

  if (loading) return <PageLoader />

  return (
    <div className="min-h-screen bg-[#f6f7fb] text-slate-950">
      {user && <Sidebar user={user} onLogout={logout} />}
      <main className={user ? 'lg:pl-72' : ''}>
        <Routes>
          <Route path="/login" element={<AuthPage mode="login" setUser={setUser} />} />
          <Route path="/register" element={<AuthPage mode="register" setUser={setUser} />} />
          <Route path="/" element={<Protected user={user}><Dashboard user={user} /></Protected>} />
          <Route path="/courses" element={<Protected user={user}><Courses user={user} /></Protected>} />
          <Route path="/tests" element={<Protected user={user}><Tests /></Protected>} />
          <Route path="/tests/new" element={<Protected user={user}><TestBuilder user={user} /></Protected>} />
          <Route path="/tests/:id/take" element={<Protected user={user}><TakeTest /></Protected>} />
          <Route path="/results" element={<Protected user={user}><Results /></Protected>} />
          <Route path="/results/:id" element={<Protected user={user}><ResultDetail /></Protected>} />
          <Route path="/users" element={<Protected user={user}><UsersManagement user={user} /></Protected>} />
        </Routes>
      </main>
    </div>
  )
}

function Protected({ user, children }) {
  if (!user) return <Navigate to="/login" replace />
  return children
}

function Sidebar({ user, onLogout }) {
  const links = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/courses', label: 'Darslar', icon: BookOpen },
    { to: '/tests', label: 'Mock testlar', icon: ClipboardList },
    { to: '/results', label: 'Natijalar', icon: BarChart3 },
  ]
  if (user.role !== 'student') links.splice(3, 0, { to: '/tests/new', label: 'Test yaratish', icon: Plus })
  if (user.role === 'admin') links.push({ to: '/users', label: 'Foydalanuvchilar', icon: Users })

  return (
    <aside className="fixed inset-x-0 top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur lg:inset-y-0 lg:right-auto lg:w-72 lg:border-b-0 lg:border-r-0 lg:bg-slate-950 lg:text-white">
      <div className="flex h-16 items-center gap-3 px-5 lg:h-20">
        <div className="grid size-10 place-items-center rounded-lg bg-cyan-500 text-white shadow-sm">
          <GraduationCap size={22} />
        </div>
        <div>
          <p className="text-base font-semibold">EduMock AI</p>
          <p className="text-xs text-slate-500 lg:text-slate-400">{roleLabel(user.role)}</p>
        </div>
      </div>
      <nav className="flex gap-2 overflow-x-auto px-3 pb-3 lg:block lg:space-y-1 lg:px-4">
        {links.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => [
              'flex min-w-max items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition',
              isActive
                ? 'bg-cyan-50 text-cyan-800 lg:bg-white/10 lg:text-white'
                : 'text-slate-700 hover:bg-slate-100 lg:text-slate-300 lg:hover:bg-white/10 lg:hover:text-white',
            ].join(' ')}
          >
            <item.icon size={18} />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="hidden border-t border-white/10 p-4 lg:absolute lg:inset-x-0 lg:bottom-0 lg:block">
        <div className="mb-4 rounded-md border border-white/10 bg-white/[0.04] px-3 py-3">
          <p className="text-xs font-medium text-slate-400">Joriy profil</p>
          <p className="mt-1 truncate text-sm font-semibold">{user.first_name || user.username}</p>
          <p className="truncate text-xs text-slate-400">{user.email || user.username}</p>
        </div>
        <button onClick={onLogout} className="flex w-full items-center justify-center gap-2 rounded-md border border-white/15 px-3 py-2 text-sm font-medium text-slate-200 hover:bg-white/10">
          <LogOut size={16} /> Chiqish
        </button>
      </div>
    </aside>
  )
}

function AuthPage({ mode, setUser }) {
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '', email: '', first_name: '', last_name: '', role: 'student' })
  const [error, setError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    try {
      if (mode === 'register') {
        await api.post('/auth/register/', form)
      }
      const token = await api.post('/auth/login/', { username: form.username, password: form.password })
      localStorage.setItem('access', token.data.access)
      localStorage.setItem('refresh', token.data.refresh)
      const me = await api.get('/auth/me/')
      setUser(me.data)
      navigate('/')
    } catch {
      setError("Login yoki ro'yxatdan o'tishda xatolik yuz berdi.")
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-[#f6f7fb] px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl shadow-slate-200/70 lg:grid-cols-[0.95fr_1.05fr]">
        <section className="hidden bg-slate-950 p-8 text-white lg:block">
          <div className="flex items-center gap-3">
            <div className="grid size-11 place-items-center rounded-lg bg-cyan-500">
              <GraduationCap size={23} />
            </div>
            <div>
              <p className="text-lg font-semibold">EduMock AI</p>
              <p className="text-sm text-slate-400">Intellektual mock test moduli</p>
            </div>
          </div>

          <div className="mt-12">
            <p className="text-sm font-medium uppercase text-cyan-300">Daraja prognozi</p>
            <h1 className="mt-3 max-w-sm text-3xl font-semibold leading-tight">Talaba natijasini mavzu va tarix asosida tahlil qiling.</h1>
          </div>

          <div className="mt-10 grid grid-cols-4 gap-2">
            {['A2', 'B1', 'B2', 'C1'].map((level, index) => (
              <div key={level} className="rounded-md border border-white/10 bg-white/[0.06] p-3">
                <div className="h-20 rounded bg-cyan-400/15" style={{ transform: `scaleY(${0.45 + index * 0.15})`, transformOrigin: 'bottom' }} />
                <p className="mt-3 text-center text-sm font-semibold">{level}</p>
              </div>
            ))}
          </div>
        </section>

        <form onSubmit={submit} className="p-6 sm:p-8 lg:p-10">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="grid size-11 place-items-center rounded-lg bg-cyan-500 text-white">
              {mode === 'register' ? <UserPlus size={22} /> : <GraduationCap size={22} />}
            </div>
            <div>
              <p className="text-lg font-semibold">EduMock AI</p>
              <p className="text-sm text-slate-500">Intellektual mock test moduli</p>
            </div>
          </div>
          <div className="mb-6">
            <h1 className="text-2xl font-semibold text-slate-950">{mode === 'register' ? "Ro'yxatdan o'tish" : 'Tizimga kirish'}</h1>
            <p className="mt-2 text-sm text-slate-500">Akkount ma'lumotlarini kiriting.</p>
          </div>
          {error && <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
          <Field label="Username" value={form.username} onChange={(value) => setForm({ ...form, username: value })} />
          <Field label="Parol" type="password" value={form.password} onChange={(value) => setForm({ ...form, password: value })} />
          {mode === 'register' && (
            <>
              <Field label="Email" type="email" value={form.email} onChange={(value) => setForm({ ...form, email: value })} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Ism" value={form.first_name} onChange={(value) => setForm({ ...form, first_name: value })} />
                <Field label="Familiya" value={form.last_name} onChange={(value) => setForm({ ...form, last_name: value })} />
              </div>
              <label className="mb-4 block text-sm font-medium text-slate-700">
                Rol
                <select className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 outline-none transition focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
                  <option value="student">Talaba</option>
                  <option value="teacher">O'qituvchi</option>
                  <option value="admin">Administrator</option>
                </select>
              </label>
            </>
          )}
          <button className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800">
            {mode === 'register' ? "Ro'yxatdan o'tish" : 'Kirish'}
            <ArrowRight size={16} />
          </button>
          <Link className="mt-4 block text-center text-sm font-semibold text-cyan-700" to={mode === 'register' ? '/login' : '/register'}>
            {mode === 'register' ? 'Akkount bor, login' : "Yangi akkount yaratish"}
          </Link>
        </form>
      </div>
    </div>
  )
}

function Dashboard({ user }) {
  const [stats, setStats] = useState(null)
  useEffect(() => {
    api.get('/dashboard/stats/').then((res) => setStats(res.data))
  }, [])

  const levels = useMemo(() => Object.entries(stats?.level_distribution || {}).map(([name, value]) => ({ name, value })), [stats])
  const testBars = useMemo(() => (stats?.attempts_by_test || []).map((item) => ({ name: item.mock_test__title, count: item.count })), [stats])
  const progressData = useMemo(() => {
    return [...(stats?.last_results || [])]
      .reverse()
      .map((item) => ({
        name: new Date(item.created_at).toLocaleDateString(),
        foiz: Number(item.percentage),
      }))
  }, [stats])

  if (!stats) return <PageLoader />
  return (
    <Page title="Dashboard" subtitle={`${roleLabel(user.role)} uchun umumiy ko'rsatkichlar`}>
      <section className="mb-6 rounded-lg border border-slate-200 bg-slate-950 p-5 text-white shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-medium text-cyan-300">{roleLabel(user.role)}</p>
            <h2 className="mt-1 text-2xl font-semibold">Bugungi o'quv ko'rsatkichlari</h2>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-md border border-white/10 bg-white/[0.06] px-4 py-3">
              <p className="text-lg font-semibold">{stats.total_attempts}</p>
              <p className="text-xs text-slate-400">urinish</p>
            </div>
            <div className="rounded-md border border-white/10 bg-white/[0.06] px-4 py-3">
              <p className="text-lg font-semibold">{Number(stats.average_percentage).toFixed(1)}%</p>
              <p className="text-xs text-slate-400">o'rtacha</p>
            </div>
            <div className="rounded-md border border-white/10 bg-white/[0.06] px-4 py-3">
              <p className="text-lg font-semibold">{levels.length}</p>
              <p className="text-xs text-slate-400">daraja</p>
            </div>
          </div>
        </div>
      </section>
      <div className={`grid gap-4 sm:grid-cols-2 ${user.role === 'admin' ? 'lg:grid-cols-3 xl:grid-cols-5' : 'lg:grid-cols-4'}`}>
        {user.role === 'admin' && <Stat label="Jami foydalanuvchilar" value={stats.total_users} icon={Users} tone="rose" />}
        <Stat label="Jami darslar" value={stats.total_lessons} icon={BookOpen} tone="cyan" />
        <Stat label="Jami testlar" value={stats.total_tests} icon={ClipboardList} tone="violet" />
        <Stat label="Topshirilgan testlar" value={stats.total_attempts} icon={CheckCircle2} tone="emerald" />
        <Stat label="O'rtacha natija" value={`${Number(stats.average_percentage).toFixed(1)}%`} icon={Gauge} tone="amber" />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        {user.role === 'student' ? (
          <Panel title="Mening bilim o'sish dinamikam" icon={TrendingUp}>
            {progressData.length ? <ChartFrame>
              <LineChart data={progressData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="foiz" stroke="#0891b2" strokeWidth={3} activeDot={{ r: 8 }} />
              </LineChart>
            </ChartFrame> : <EmptyState text="Sizda hali test natijalari mavjud emas." />}
          </Panel>
        ) : (
          <Panel title="Darajalar taqsimoti" icon={Target}>
            {levels.length ? <ChartFrame>
              <PieChart>
                <Pie dataKey="value" data={levels} outerRadius={95} fill="#0891b2" label />
                <Tooltip />
                <Legend />
              </PieChart>
            </ChartFrame> : <EmptyState text="Daraja statistikasi hali shakllanmagan." />}
          </Panel>
        )}
        <Panel title={user.role === 'student' ? "Mening so'nggi natijalarim" : "Testlar bo'yicha urinishlar"} icon={user.role === 'student' ? BarChart3 : TrendingUp}>
          {user.role === 'student' ? (
            <ResultTable rows={stats.last_results || []} link />
          ) : (
            testBars.length ? <ChartFrame>
              <BarChart data={testBars}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#7c3aed" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ChartFrame> : <EmptyState text="Test urinishlari hali yo'q." />
          )}
        </Panel>
      </div>
      {user.role !== 'student' && (
        <Panel title="Oxirgi natijalar" icon={BarChart3} className="mt-6">
          <ResultTable rows={stats.last_results || []} link />
        </Panel>
      )}
      <Panel title="Eng ko'p xato qilingan mavzular" icon={AlertTriangle} className="mt-6">
        <WeakTopics rows={stats.weak_topics || []} />
      </Panel>
    </Page>
  )
}

function Courses({ user }) {
  const [courses, setCourses] = useState([])
  const [lessons, setLessons] = useState([])
  const [materials, setMaterials] = useState([])
  const [courseForm, setCourseForm] = useState({ title: '', description: '' })
  const [lessonForm, setLessonForm] = useState({ course: '', title: '', description: '', order: 1 })
  const [materialForm, setMaterialForm] = useState({ lesson: '', title: '', content: '', file_url: '' })

  const load = async () => {
    const [courseRes, lessonRes, materialRes] = await Promise.all([api.get('/courses/'), api.get('/lessons/'), api.get('/materials/')])
    setCourses(courseRes.data)
    setLessons(lessonRes.data)
    setMaterials(materialRes.data)
  }
  useEffect(() => {
    let ignore = false
    Promise.all([api.get('/courses/'), api.get('/lessons/'), api.get('/materials/')]).then(([courseRes, lessonRes, materialRes]) => {
      if (ignore) return
      setCourses(courseRes.data)
      setLessons(lessonRes.data)
      setMaterials(materialRes.data)
    })
    return () => {
      ignore = true
    }
  }, [])

  const createCourse = async (event) => {
    event.preventDefault()
    await api.post('/courses/', courseForm)
    setCourseForm({ title: '', description: '' })
    load()
  }

  const createLesson = async (event) => {
    event.preventDefault()
    await api.post('/lessons/', lessonForm)
    setLessonForm({ course: '', title: '', description: '', order: 1 })
    load()
  }

  const createMaterial = async (event) => {
    event.preventDefault()
    await api.post('/materials/', materialForm)
    setMaterialForm({ lesson: '', title: '', content: '', file_url: '' })
    load()
  }

  return (
    <Page title="Darslar" subtitle="Kurslar va mavzular ro'yxati">
      {user.role !== 'student' && (
        <div className="grid gap-6 xl:grid-cols-3">
          <Panel title="Kurs qo'shish" icon={Layers3}>
            <form onSubmit={createCourse} className="space-y-3">
              <Input placeholder="Kurs nomi" value={courseForm.title} onChange={(value) => setCourseForm({ ...courseForm, title: value })} />
              <Textarea placeholder="Tavsif" value={courseForm.description} onChange={(value) => setCourseForm({ ...courseForm, description: value })} />
              <PrimaryButton icon={Plus}>Kurs yaratish</PrimaryButton>
            </form>
          </Panel>
          <Panel title="Dars qo'shish" icon={BookOpen}>
            <form onSubmit={createLesson} className="space-y-3">
              <Select value={lessonForm.course} onChange={(value) => setLessonForm({ ...lessonForm, course: value })}>
                <option value="">Kurs tanlang</option>
                {courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
              </Select>
              <Input placeholder="Dars nomi" value={lessonForm.title} onChange={(value) => setLessonForm({ ...lessonForm, title: value })} />
              <Textarea placeholder="Dars tavsifi" value={lessonForm.description} onChange={(value) => setLessonForm({ ...lessonForm, description: value })} />
              <PrimaryButton icon={Plus}>Dars yaratish</PrimaryButton>
            </form>
          </Panel>
          <Panel title="Material qo'shish" icon={FileText}>
            <form onSubmit={createMaterial} className="space-y-3">
              <Select value={materialForm.lesson} onChange={(value) => setMaterialForm({ ...materialForm, lesson: value })}>
                <option value="">Dars tanlang</option>
                {lessons.map((lesson) => <option key={lesson.id} value={lesson.id}>{lesson.course_title} / {lesson.title}</option>)}
              </Select>
              <Input placeholder="Material nomi" value={materialForm.title} onChange={(value) => setMaterialForm({ ...materialForm, title: value })} />
              <Textarea placeholder="Qisqa matn yoki konspekt" value={materialForm.content} onChange={(value) => setMaterialForm({ ...materialForm, content: value })} />
              <input className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" placeholder="Fayl havolasi (ixtiyoriy)" value={materialForm.file_url} onChange={(event) => setMaterialForm({ ...materialForm, file_url: event.target.value })} />
              <PrimaryButton icon={Plus}>Material yaratish</PrimaryButton>
            </form>
          </Panel>
        </div>
      )}
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {lessons.map((lesson) => (
          <article key={lesson.id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase text-cyan-700">{lesson.course_title}</p>
                <h2 className="mt-2 text-lg font-semibold">{lesson.title}</h2>
              </div>
              <div className="grid size-10 shrink-0 place-items-center rounded-md bg-cyan-50 text-cyan-700">
                <BookOpen size={18} />
              </div>
            </div>
            <p className="mt-3 min-h-10 text-sm leading-6 text-slate-600">{lesson.description || "Tavsif kiritilmagan."}</p>
            <div className="mt-5 border-t border-slate-100 pt-4">
              <p className="text-xs font-semibold uppercase text-slate-500">Materiallar</p>
              <div className="mt-2 space-y-2">
                {materials.filter((material) => material.lesson === lesson.id).map((material) => (
                  <div key={material.id} className="border-l-2 border-cyan-200 pl-3">
                    <p className="text-sm font-semibold">{material.title}</p>
                    {material.content && <p className="mt-1 line-clamp-2 text-xs text-slate-600">{material.content}</p>}
                    {material.file_url && <a className="mt-1 inline-block text-xs font-semibold text-emerald-700" href={material.file_url} target="_blank" rel="noreferrer">Faylni ochish</a>}
                  </div>
                ))}
                {!materials.some((material) => material.lesson === lesson.id) && <p className="text-sm text-slate-500">Material yo'q.</p>}
              </div>
            </div>
          </article>
        ))}
      </div>
    </Page>
  )
}

function Tests() {
  const [tests, setTests] = useState([])
  useEffect(() => { api.get('/tests/').then((res) => setTests(res.data)) }, [])
  return (
    <Page title="Mock testlar" subtitle="Faol testlar va topshirish sahifalari">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {tests.map((test) => (
          <article key={test.id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase text-violet-700">{test.lesson_title}</p>
                <h2 className="mt-2 text-lg font-semibold">{test.title}</h2>
              </div>
              <span className="inline-flex items-center gap-1 rounded-md bg-violet-50 px-2 py-1 text-xs font-semibold text-violet-700">
                <ClipboardList size={13} /> {test.question_count} savol
              </span>
            </div>
            <div className="mt-4 flex items-center gap-2 text-xs font-medium text-slate-500">
              <Clock3 size={14} />
              {test.duration_minutes} daqiqa
            </div>
            <p className="mt-3 min-h-10 text-sm leading-6 text-slate-600">{test.description || "Mock test tavsifi mavjud emas."}</p>
            <Link className="mt-5 inline-flex items-center gap-2 rounded-md bg-slate-950 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800" to={`/tests/${test.id}/take`}>
              Testni boshlash <ArrowRight size={15} />
            </Link>
          </article>
        ))}
      </div>
    </Page>
  )
}

function TestBuilder() {
  const navigate = useNavigate()
  const [lessons, setLessons] = useState([])
  const [form, setForm] = useState({
    lesson: '',
    title: '',
    description: '',
    duration_minutes: 30,
    questions: [emptyQuestion()],
  })

  useEffect(() => { api.get('/lessons/').then((res) => setLessons(res.data)) }, [])

  const updateQuestion = (index, patch) => {
    const questions = form.questions.map((question, current) => current === index ? { ...question, ...patch } : question)
    setForm({ ...form, questions })
  }

  const updateOption = (questionIndex, optionIndex, patch) => {
    const questions = form.questions.map((question, current) => {
      if (current !== questionIndex) return question
      return {
        ...question,
        options: question.options.map((option, index) => index === optionIndex ? { ...option, ...patch } : { ...option, is_correct: patch.is_correct ? false : option.is_correct }),
      }
    })
    setForm({ ...form, questions })
  }

  const submit = async (event) => {
    event.preventDefault()
    const payload = {
      ...form,
      duration_minutes: Number(form.duration_minutes),
      questions: form.questions.map((question, index) => ({ ...question, order: index + 1, points: Number(question.points) || 1 })),
    }
    await api.post('/tests/', payload)
    navigate('/tests')
  }

  return (
    <Page title="Mock test yaratish" subtitle="Savollar va javob variantlarini bitta oynada kiriting">
      <form onSubmit={submit} className="space-y-6">
        <Panel title="Test ma'lumotlari" icon={ClipboardList}>
          <div className="grid gap-3 md:grid-cols-2">
            <Select value={form.lesson} onChange={(value) => setForm({ ...form, lesson: value })}>
              <option value="">Dars tanlang</option>
              {lessons.map((lesson) => <option key={lesson.id} value={lesson.id}>{lesson.course_title} / {lesson.title}</option>)}
            </Select>
            <Input placeholder="Test nomi" value={form.title} onChange={(value) => setForm({ ...form, title: value })} />
            <Input type="number" placeholder="Davomiylik" value={form.duration_minutes} onChange={(value) => setForm({ ...form, duration_minutes: value })} />
          </div>
          <Textarea placeholder="Tavsif" value={form.description} onChange={(value) => setForm({ ...form, description: value })} />
        </Panel>
        {form.questions.map((question, qIndex) => (
          <Panel key={qIndex} title={`${qIndex + 1}-savol`} icon={Target}>
            <div className="space-y-3">
              <Select value={question.topic} onChange={(value) => updateQuestion(qIndex, { topic: value })}>
                <option value="">Ko'nikmani (Skill) tanlang</option>
                <option value="grammar">Grammar (Grammatika)</option>
                <option value="vocabulary">Vocabulary (Lug'at boyligi)</option>
                <option value="reading">Reading (O'qish tushunish)</option>
                <option value="listening">Listening (Eshitish tushunish)</option>
              </Select>
              <Textarea placeholder="Savol matni" value={question.text} onChange={(value) => updateQuestion(qIndex, { text: value })} />
              <Input type="number" placeholder="Ball" value={question.points} onChange={(value) => updateQuestion(qIndex, { points: value })} />
              <div className="grid gap-3 md:grid-cols-2">
                {question.options.map((option, oIndex) => (
                  <label key={oIndex} className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 transition has-[:checked]:border-cyan-400 has-[:checked]:bg-cyan-50">
                    <input type="radio" checked={option.is_correct} onChange={() => updateOption(qIndex, oIndex, { is_correct: true })} />
                    <input className="w-full outline-none" placeholder={`Variant ${oIndex + 1}`} value={option.text} onChange={(event) => updateOption(qIndex, oIndex, { text: event.target.value })} />
                  </label>
                ))}
              </div>
            </div>
          </Panel>
        ))}
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => setForm({ ...form, questions: [...form.questions, emptyQuestion()] })} className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50">
            Savol qo'shish
          </button>
          <PrimaryButton icon={CheckCircle2}>Testni saqlash</PrimaryButton>
        </div>
      </form>
    </Page>
  )
}

function TakeTest() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [test, setTest] = useState(null)
  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState({})
  const [timeLeft, setTimeLeft] = useState(null)
  const [activeSection, setActiveSection] = useState(0)
  const [showConfirm, setShowConfirm] = useState(false)

  const answersRef = useRef(answers)
  useEffect(() => { answersRef.current = answers }, [answers])

  useEffect(() => {
    Promise.all([
      api.get(`/tests/${id}/`),
      api.get(`/tests/${id}/questions/`)
    ]).then(([testRes, questionsRes]) => {
      setTest(testRes.data)
      setQuestions(questionsRes.data)
      setTimeLeft(testRes.data.duration_minutes * 60)
    }).catch((err) => console.error('Test yuklashda xatolik:', err))
  }, [id])

  const submit = async () => {
    const currentAnswers = answersRef.current
    const payload = { answers: Object.entries(currentAnswers).map(([question, selected_option]) => ({ question, selected_option })) }
    try {
      const res = await api.post(`/tests/${id}/submit/`, payload)
      navigate(`/results/${res.data.id}`)
    } catch {
      alert('Natijalarni topshirishda xatolik yuz berdi.')
    }
  }

  useEffect(() => {
    if (timeLeft === null) return
    if (timeLeft <= 0) { alert('Vaqt tugadi! Natijangiz avtomatik topshiriladi.'); submit(); return }
    const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000)
    return () => clearInterval(timer)
  }, [timeLeft])

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const colorMap = {
    indigo: { tab: 'bg-indigo-600 text-white border-indigo-600', header: 'bg-indigo-700', badge: 'bg-indigo-100 text-indigo-700', ring: 'ring-indigo-400', dot: 'bg-indigo-600' },
    violet: { tab: 'bg-violet-600 text-white border-violet-600', header: 'bg-violet-700', badge: 'bg-violet-100 text-violet-700', ring: 'ring-violet-400', dot: 'bg-violet-600' },
    emerald: { tab: 'bg-emerald-600 text-white border-emerald-600', header: 'bg-emerald-700', badge: 'bg-emerald-100 text-emerald-700', ring: 'ring-emerald-400', dot: 'bg-emerald-600' },
    amber: { tab: 'bg-amber-500 text-white border-amber-500', header: 'bg-amber-600', badge: 'bg-amber-100 text-amber-700', ring: 'ring-amber-400', dot: 'bg-amber-500' },
    slate: { tab: 'bg-slate-700 text-white border-slate-700', header: 'bg-slate-800', badge: 'bg-slate-100 text-slate-700', ring: 'ring-slate-400', dot: 'bg-slate-700' },
  }

  const SECTION_META = {
    grammar: { label: 'Grammar', emoji: '📝', color: 'indigo', desc: "Grammatika bo'limi" },
    vocabulary: { label: 'Vocabulary', emoji: '📚', color: 'violet', desc: "Lug'at bo'limi" },
    reading: { label: 'Reading', emoji: '📖', color: 'emerald', desc: "O'qish tushunish" },
    listening: { label: 'Listening', emoji: '🎧', color: 'amber', desc: 'Eshitish tushunish' },
  }

  const sections = useMemo(() => {
    if (!questions.length) return []
    const groups = {}
    questions.forEach((q) => {
      const topic = q.topic || 'grammar'
      if (!groups[topic]) groups[topic] = []
      groups[topic].push(q)
    })
    const order = ['grammar', 'vocabulary', 'reading', 'listening']
    const sortedTopics = Object.keys(groups).sort((a, b) => {
      const ai = order.indexOf(a); const bi = order.indexOf(b)
      if (ai !== -1 && bi !== -1) return ai - bi
      if (ai !== -1) return -1; if (bi !== -1) return 1
      return a.localeCompare(b)
    })
    return sortedTopics.map((topic) => ({
      topic,
      meta: SECTION_META[topic] || { label: topic.toUpperCase(), emoji: '📋', color: 'slate', desc: topic },
      questions: groups[topic],
    }))
  }, [questions])

  if (!questions.length || !sections.length) return <PageLoader />

  const currentSection = sections[activeSection]
  const cm = colorMap[currentSection.meta.color] || colorMap.slate
  const totalAnswered = Object.keys(answers).length
  const progressPct = questions.length ? Math.round((totalAnswered / questions.length) * 100) : 0
  const sectionAnswered = currentSection.questions.filter((q) => answers[q.id] !== undefined).length

  return (
    <div className="min-h-screen bg-[#f0f2f5]" style={{ paddingTop: '3.5rem' }}>

      {/* ── IELTS Top Bar ─────────────────────────────────── */}
      <div className="fixed inset-x-0 top-0 z-50 flex h-14 items-center justify-between border-b border-slate-800 bg-slate-950 px-4 text-white shadow-lg">
        <div className="flex items-center gap-3">
          <div className="grid size-8 place-items-center rounded bg-cyan-500">
            <GraduationCap size={16} />
          </div>
          <div className="hidden sm:block">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">IELTS Academic Mock</p>
            <p className="text-sm font-bold leading-none">{test?.title}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 rounded-md bg-slate-800/80 px-3 py-1.5">
            <span className="text-[11px] text-slate-400">Javoblar</span>
            <span className="text-sm font-bold text-cyan-400">{totalAnswered}<span className="text-slate-500">/{questions.length}</span></span>
          </div>
          {timeLeft !== null && (
            <div className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-mono text-sm font-bold transition-all ${timeLeft < 180 ? 'bg-rose-600 animate-pulse' : 'bg-slate-800/80'}`}>
              <Clock3 size={13} className={timeLeft < 180 ? 'text-white' : 'text-cyan-400'} />
              {formatTime(timeLeft)}
            </div>
          )}
          <button
            type="button"
            onClick={() => setShowConfirm(true)}
            className="rounded-md bg-cyan-600 px-4 py-1.5 text-xs font-bold hover:bg-cyan-500 transition"
          >
            Topshirish
          </button>
        </div>
      </div>

      {/* ── Submit Confirm Modal ───────────────────────────── */}
      {showConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="mx-4 w-full max-w-sm rounded-2xl border border-slate-700 bg-slate-900 p-6 text-white shadow-2xl">
            <div className="mb-4 grid size-12 place-items-center rounded-full bg-amber-500/20 text-amber-400">
              <AlertTriangle size={24} />
            </div>
            <h3 className="text-lg font-bold">Testni topshirmoqchimisiz?</h3>
            <p className="mt-2 text-sm text-slate-400">
              Siz <strong className="text-white">{totalAnswered}/{questions.length}</strong> ta savolga javob berdingiz.
              {totalAnswered < questions.length && <span className="text-amber-400"> {questions.length - totalAnswered} ta savol javobsiz qoldi.</span>}
            </p>
            <div className="mt-6 flex gap-3">
              <button onClick={() => setShowConfirm(false)} className="flex-1 rounded-xl border border-slate-600 py-2.5 text-sm font-semibold hover:bg-slate-800 transition">Bekor qilish</button>
              <button onClick={submit} className="flex-1 rounded-xl bg-cyan-600 py-2.5 text-sm font-bold hover:bg-cyan-500 transition">Topshirish</button>
            </div>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-6xl px-3 py-4 lg:px-6 space-y-4">

        {/* ── Overall Progress ───────────────────────────────── */}
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Umumiy progress</span>
            <span className="text-xs font-bold text-slate-700">{progressPct}% bajarildi</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-teal-400 transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {sections.map((sec) => {
              const ans = sec.questions.filter((q) => answers[q.id] !== undefined).length
              const c = colorMap[sec.meta.color] || colorMap.slate
              const done = ans === sec.questions.length
              return (
                <span
                  key={sec.topic}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold transition ${done ? c.badge : 'bg-slate-100 text-slate-500'}`}
                >
                  {sec.meta.emoji} {sec.meta.label}: {ans}/{sec.questions.length}
                </span>
              )
            })}
          </div>
        </div>

        {/* ── Section Tabs ───────────────────────────────────── */}
        <div className="flex flex-wrap gap-2">
          {sections.map((sec, idx) => {
            const ans = sec.questions.filter((q) => answers[q.id] !== undefined).length
            const c = colorMap[sec.meta.color] || colorMap.slate
            const isActive = activeSection === idx
            return (
              <button
                key={sec.topic}
                type="button"
                onClick={() => setActiveSection(idx)}
                className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-all shadow-sm ${isActive ? c.tab : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              >
                <span className="text-base">{sec.meta.emoji}</span>
                <span className="hidden sm:inline">{sec.meta.label}</span>
                <span className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${isActive ? 'bg-white/25 text-white' : ans === sec.questions.length ? c.badge : 'bg-slate-100 text-slate-500'}`}>
                  {ans}/{sec.questions.length}
                </span>
              </button>
            )
          })}
        </div>

        {/* ── Two-column layout ──────────────────────────────── */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start">

          {/* ── Left: Questions ─────────────────────────────── */}
          <div className="flex-1 space-y-4">

            {/* Section Header */}
            <div className={`rounded-2xl p-5 text-white shadow-lg ${cm.header}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-widest opacity-70">
                    Bo'lim {activeSection + 1} / {sections.length}
                  </p>
                  <h2 className="mt-1 text-2xl font-extrabold tracking-tight">
                    {currentSection.meta.emoji} {currentSection.meta.label} Section
                  </h2>
                  <p className="mt-0.5 text-sm opacity-75">{currentSection.meta.desc} · {currentSection.questions.length} ta savol</p>
                </div>
                <div className="hidden sm:flex flex-col items-end gap-0.5">
                  <span className="text-4xl font-black">{sectionAnswered}</span>
                  <span className="text-xs opacity-60">/ {currentSection.questions.length} javob</span>
                </div>
              </div>
            </div>

            {/* Reading / Listening Passage */}
            {currentSection.questions[0]?.passage && (
              <div className={`rounded-2xl bg-white border-l-[5px] p-5 shadow-sm ${
                currentSection.topic === 'listening' ? 'border-amber-400' : 'border-emerald-400'
              }`}>
                <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {currentSection.topic === 'listening' ? '🎧 Audio Transcript (O\'qing)' : '📖 Reading Passage'}
                </p>
                <p className="text-sm leading-7 text-slate-700 whitespace-pre-line">
                  {currentSection.questions[0].passage}
                </p>
              </div>
            )}

            {/* Question cards */}
            {currentSection.questions.map((question) => {
              const overallIndex = questions.indexOf(question) + 1
              const isAnswered = answers[question.id] !== undefined
              const qtype = question.question_type || 'mcq'

              return (
                <div
                  key={question.id}
                  id={`question-${question.id}`}
                  className={`rounded-2xl border bg-white p-5 shadow-sm transition-all duration-200 ${
                    isAnswered ? `ring-2 ${cm.ring} border-transparent` : 'border-slate-200'
                  }`}
                >
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-black ${isAnswered ? cm.badge : 'bg-slate-100 text-slate-500'}`}>
                        {overallIndex}
                      </span>
                      <p className="text-sm font-semibold leading-relaxed text-slate-800">{question.text}</p>
                    </div>
                    {qtype === 'true_false' && (
                      <span className="shrink-0 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-600">T/F/NG</span>
                    )}
                  </div>

                  <div className="pl-10">
                    {qtype === 'true_false' ? (
                      <div className="flex flex-wrap gap-2">
                        {question.options.map((opt) => {
                          const isSelected = answers[question.id] === opt.id
                          const color = opt.text === 'True'
                            ? isSelected ? 'border-emerald-400 bg-emerald-50 text-emerald-700 shadow-sm' : 'border-slate-200 text-slate-600 hover:border-emerald-200 hover:bg-emerald-50/50'
                            : opt.text === 'False'
                              ? isSelected ? 'border-rose-400 bg-rose-50 text-rose-700 shadow-sm' : 'border-slate-200 text-slate-600 hover:border-rose-200 hover:bg-rose-50/50'
                              : isSelected ? 'border-amber-400 bg-amber-50 text-amber-700 shadow-sm' : 'border-slate-200 text-slate-600 hover:border-amber-200 hover:bg-amber-50/50'
                          return (
                            <label key={opt.id} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all ${color}`}>
                              <input type="radio" name={`q-${question.id}`} checked={answers[question.id] === opt.id} onChange={() => setAnswers({ ...answers, [question.id]: opt.id })} className="sr-only" />
                              {opt.text === 'True' ? '✓ True' : opt.text === 'False' ? '✗ False' : '? Not Given'}
                            </label>
                          )
                        })}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {question.options.map((opt, oi) => {
                          const isSelected = answers[question.id] === opt.id
                          return (
                            <label
                              key={opt.id}
                              className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition-all ${
                                isSelected ? `${cm.badge} border-current font-semibold shadow-sm` : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                              }`}
                            >
                              <span className={`flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${isSelected ? 'border-current bg-white' : 'border-slate-300 text-slate-400'}`}>
                                {String.fromCharCode(65 + oi)}
                              </span>
                              <input type="radio" name={`q-${question.id}`} checked={isSelected} onChange={() => setAnswers({ ...answers, [question.id]: opt.id })} className="sr-only" />
                              {opt.text}
                            </label>
                          )
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}

            {/* Section Nav */}
            <div className="flex justify-between items-center py-2">
              {activeSection > 0 ? (
                <button
                  type="button"
                  onClick={() => { setActiveSection((p) => p - 1); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                  className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition shadow-sm"
                >
                  ← Avvalgi bo'lim
                </button>
              ) : <div />}
              {activeSection < sections.length - 1 ? (
                <button
                  type="button"
                  onClick={() => { setActiveSection((p) => p + 1); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                  className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-cyan-700 transition shadow-sm"
                >
                  Keyingi bo'lim <ArrowRight size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowConfirm(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-green-700 transition shadow-sm"
                >
                  <CheckCircle2 size={16} /> Testni topshirish
                </button>
              )}
            </div>
          </div>

          {/* ── Right: Navigation Panel ─────────────────────── */}
          <div className="w-full shrink-0 lg:sticky lg:top-[4.5rem] lg:w-52 space-y-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">Savollar ({currentSection.meta.label})</p>
              <div className="flex flex-wrap gap-1.5">
                {currentSection.questions.map((q) => {
                  const oi = questions.indexOf(q) + 1
                  const isAns = answers[q.id] !== undefined
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => document.getElementById(`question-${q.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                      className={`flex size-8 items-center justify-center rounded-lg text-xs font-bold transition ${isAns ? cm.tab : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                      title={`Savol ${oi}`}
                    >
                      {oi}
                    </button>
                  )
                })}
              </div>
              <div className="mt-3 space-y-1 border-t border-slate-100 pt-3">
                <div className="flex items-center gap-2 text-[11px] text-slate-500">
                  <div className={`size-3 rounded ${cm.tab.split(' ')[0]}`} />Javob berildi
                </div>
                <div className="flex items-center gap-2 text-[11px] text-slate-500">
                  <div className="size-3 rounded bg-slate-200" />Javob berilmadi
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">Bo'limlar</p>
              <div className="space-y-1.5">
                {sections.map((sec, idx) => {
                  const ans = sec.questions.filter((q) => answers[q.id] !== undefined).length
                  const done = ans === sec.questions.length
                  const c = colorMap[sec.meta.color] || colorMap.slate
                  const isActive = activeSection === idx
                  return (
                    <button
                      key={sec.topic}
                      type="button"
                      onClick={() => setActiveSection(idx)}
                      className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition ${isActive ? c.tab : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}
                    >
                      <span>{sec.meta.emoji} {sec.meta.label}</span>
                      <span className={`text-[11px] font-bold ${isActive ? 'text-white/80' : done ? 'text-green-600' : 'text-slate-400'}`}>
                        {ans}/{sec.questions.length}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}



function Results() {
  const [rows, setRows] = useState([])
  useEffect(() => { api.get('/results/').then((res) => setRows(res.data)) }, [])
  return (
    <Page title="Natijalar tarixi" subtitle="Avvalgi test urinishlari va daraja bashoratlari">
      <Panel title="Urinishlar" icon={BarChart3}>
        <ResultTable rows={rows} link />
      </Panel>
    </Page>
  )
}

function ResultDetail() {
  const { id } = useParams()
  const [result, setResult] = useState(null)
  useEffect(() => { api.get(`/results/${id}/`).then((res) => setResult(res.data)) }, [id])
  if (!result) return <PageLoader />
  return (
    <Page title="Natija va bashorat" subtitle={result.mock_test_title}>
      <div className="grid gap-4 md:grid-cols-4">
        <Stat label="Foiz" value={`${result.percentage}%`} icon={Gauge} tone="cyan" />
        <Stat label="Ball" value={`${result.score}/${result.total_score}`} icon={BarChart3} tone="violet" />
        <Stat label="To'g'ri" value={result.correct_count} icon={CheckCircle2} tone="emerald" />
        <Stat label="Noto'g'ri" value={result.wrong_count} icon={AlertTriangle} tone="rose" />
      </div>
      <Panel title={`Taxminiy daraja: ${result.prediction?.predicted_level || '-'} ${result.prediction?.ielts_band ? `(IELTS ${result.prediction.ielts_band})` : ''}`} icon={Target} className="mt-6">
        <p className="text-slate-700">{result.prediction?.summary}</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <TopicList title="Kuchli mavzular" rows={result.prediction?.strengths || []} />
          <TopicList title="Kuchaytirish kerak" rows={result.prediction?.weaknesses || []} />
        </div>
        <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-slate-700">
          {(result.prediction?.recommendations || []).map((item) => <li key={item}>{item}</li>)}
        </ul>
      </Panel>
      <Panel title="Savollar Tahlili (Review Answers)" icon={CheckCircle2} className="mt-6">
        <div className="space-y-6">
          {(result.answers || []).map((ans, index) => {
            const isCorrect = ans.is_correct
            return (
              <div key={ans.id} className={`rounded-lg border p-5 transition ${
                isCorrect ? 'border-emerald-100 bg-emerald-50/10' : 'border-rose-100 bg-rose-50/10'
              }`}>
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-sm font-semibold text-slate-900">
                    {index + 1}. {ans.question_text}
                  </h3>
                  <span className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2.5 py-0.5 text-xs font-semibold ${
                    isCorrect ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'
                  }`}>
                    {isCorrect ? "To'g'ri" : "Noto'g'ri"}
                  </span>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {(ans.options || []).map((opt) => {
                    const isSelected = opt.id === ans.selected_option
                    const isOptCorrect = opt.id === ans.correct_option_id
                    
                    let borderClass = 'border-slate-200 bg-white text-slate-800'
                    if (isSelected && isCorrect) {
                      borderClass = 'border-emerald-300 bg-emerald-50 text-emerald-800 font-medium'
                    } else if (isSelected && !isCorrect) {
                      borderClass = 'border-rose-300 bg-rose-50 text-rose-800 font-medium'
                    } else if (isOptCorrect) {
                      borderClass = 'border-emerald-300 bg-emerald-50 text-emerald-800 font-medium'
                    }
                    
                    return (
                      <div key={opt.id} className={`flex items-center gap-2 rounded-md border px-3 py-2 text-xs transition ${borderClass}`}>
                        <span className="font-semibold text-slate-400">
                          {isSelected ? '●' : '○'}
                        </span>
                        <span>{opt.text}</span>
                        {isSelected && (
                          <span className="ml-auto text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            Sizning javobingiz
                          </span>
                        )}
                        {!isSelected && isOptCorrect && (
                          <span className="ml-auto text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                            To'g'ri javob
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </Panel>
    </Page>
  )
}

function ResultTable({ rows, link = false }) {
  if (!rows.length) return <p className="text-sm text-slate-500">Hozircha natija yo'q.</p>
  return (
    <div className="overflow-x-auto rounded-md border border-slate-200">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
          <tr><th className="px-4 py-3">Test</th><th className="px-4 py-3">Foiz</th><th className="px-4 py-3">Daraja</th><th className="px-4 py-3">Sana</th><th className="px-4 py-3"></th></tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-t border-slate-200 bg-white">
              <td className="px-4 py-3 font-semibold">{row.mock_test_title}</td>
              <td className="px-4 py-3">{row.percentage}%</td>
              <td className="px-4 py-3"><LevelBadge level={row.prediction?.predicted_level} ieltsBand={row.prediction?.ielts_band} /></td>
              <td className="px-4 py-3 text-slate-600">{new Date(row.created_at).toLocaleDateString()}</td>
              <td className="px-4 py-3">{link && <Link className="inline-flex items-center gap-1 font-semibold text-cyan-700" to={`/results/${row.id}`}>Ko'rish <ArrowRight size={14} /></Link>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function TopicList({ title, rows }) {
  return (
    <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
      <h3 className="text-sm font-semibold">{title}</h3>
      <div className="mt-2 space-y-2">
        {rows.length ? rows.map((row) => (
          <div key={row.topic} className="flex items-center justify-between text-sm">
            <span>{row.topic}</span>
            <span className="font-semibold">{row.percentage}%</span>
          </div>
        )) : <p className="text-sm text-slate-500">Ma'lumot yo'q</p>}
      </div>
    </div>
  )
}

function WeakTopics({ rows }) {
  if (!rows.length) return <p className="text-sm text-slate-500">Hozircha xato qilingan mavzular statistikasi yo'q.</p>
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {rows.map((row) => (
        <div key={row.topic} className="flex items-center justify-between rounded-md border border-rose-100 bg-rose-50 px-3 py-2 text-sm">
          <span className="font-medium">{row.topic}</span>
          <span className="rounded-md bg-white px-2 py-1 text-xs font-semibold text-rose-700">{row.wrong_count} xato</span>
        </div>
      ))}
    </div>
  )
}

function Page({ title, subtitle, children }) {
  return (
    <section className="px-4 pb-10 pt-36 sm:px-6 lg:px-8 lg:pt-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6 flex flex-col gap-3 border-b border-slate-200 pb-5 md:flex-row md:items-end md:justify-between">
          <div>
          <h1 className="text-3xl font-semibold text-slate-950">{title}</h1>
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
          </div>
          <div className="hidden items-center gap-2 text-sm font-medium text-slate-500 md:flex">
            <div className="size-2 rounded-full bg-emerald-500" />
            Tizim faol
          </div>
        </header>
        {children}
      </div>
    </section>
  )
}

function Panel({ title, icon: Icon, className = '', children }) {
  return (
    <section className={`rounded-lg border border-slate-200 bg-white p-5 shadow-sm ${className}`}>
      <div className="mb-4 flex items-center gap-3">
        {Icon && <div className="grid size-9 place-items-center rounded-md bg-slate-100 text-slate-700"><Icon size={17} /></div>}
        <h2 className="text-base font-semibold">{title}</h2>
      </div>
      {children}
    </section>
  )
}

function ChartFrame({ children }) {
  return <div className="h-72 min-h-72"><ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer></div>
}

function Stat({ label, value, icon: Icon, tone = 'cyan' }) {
  const toneClass = toneClasses(tone)
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-semibold text-slate-950">{value ?? '-'}</p>
        </div>
        {Icon && <div className={`grid size-11 place-items-center rounded-md ${toneClass}`}><Icon size={20} /></div>}
      </div>
    </div>
  )
}

function Field({ label, type = 'text', value, onChange }) {
  return (
    <label className="mb-4 block text-sm font-medium text-slate-700">
      {label}
      <input required className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 outline-none transition focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100" type={type} value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  )
}

function Input({ value, onChange, ...props }) {
  return <input required className="w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100" value={value} onChange={(event) => onChange(event.target.value)} {...props} />
}

function Textarea({ value, onChange, ...props }) {
  return <textarea className="w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100" rows={3} value={value} onChange={(event) => onChange(event.target.value)} {...props} />
}

function Select({ value, onChange, children }) {
  return <select required className="w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100" value={value} onChange={(event) => onChange(event.target.value)}>{children}</select>
}

function PrimaryButton({ icon: Icon, children, ...props }) {
  return (
    <button className="inline-flex items-center gap-2 rounded-md bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800" {...props}>
      {Icon && <Icon size={16} />}
      {children}
    </button>
  )
}

function PageLoader() {
  return <div className="grid min-h-screen place-items-center bg-[#f6f7fb] text-sm text-slate-500">Yuklanmoqda...</div>
}

function LevelBadge({ level, ieltsBand }) {
  if (!level) return <span className="text-slate-400">-</span>
  return <span className="rounded-md bg-cyan-50 px-2 py-1 text-xs font-semibold text-cyan-700">{level}{ieltsBand ? ` (IELTS ${ieltsBand})` : ''}</span>
}

function EmptyState({ text }) {
  return (
    <div className="grid h-72 place-items-center rounded-md border border-dashed border-slate-300 bg-slate-50 text-center text-sm text-slate-500">
      {text}
    </div>
  )
}

function toneClasses(tone) {
  return {
    amber: 'bg-amber-50 text-amber-700',
    cyan: 'bg-cyan-50 text-cyan-700',
    emerald: 'bg-emerald-50 text-emerald-700',
    rose: 'bg-rose-50 text-rose-700',
    violet: 'bg-violet-50 text-violet-700',
  }[tone] || 'bg-cyan-50 text-cyan-700'
}

function roleLabel(role) {
  return ({ admin: 'Administrator', teacher: "O'qituvchi", student: 'Talaba' })[role] || role
}

function emptyQuestion() {
  return {
    topic: '',
    text: '',
    points: 1,
    options: [
      { text: '', is_correct: true },
      { text: '', is_correct: false },
      { text: '', is_correct: false },
      { text: '', is_correct: false },
    ],
  }
}

function UsersManagement({ user }) {
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [form, setForm] = useState({ username: '', email: '', first_name: '', last_name: '', role: 'student', password: '' })
  const [error, setError] = useState('')

  const loadUsers = async () => {
    try {
      const res = await api.get('/users/')
      setUsers(res.data)
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    loadUsers()
  }, [])

  if (user.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  const handleDelete = async (id) => {
    if (!window.confirm("Haqiqatan ham ushbu foydalanuvchini o'chirmoqchimisiz?")) return
    try {
      await api.delete(`/users/${id}/`)
      loadUsers()
    } catch (err) {
      alert("O'chirishda xatolik yuz berdi.")
    }
  }

  const handleEdit = (u) => {
    setEditingUser(u)
    setForm({
      username: u.username,
      email: u.email || '',
      first_name: u.first_name || '',
      last_name: u.last_name || '',
      role: u.role,
      password: ''
    })
    setError('')
    setShowModal(true)
  }

  const handleCreateNew = () => {
    setEditingUser(null)
    setForm({ username: '', email: '', first_name: '', last_name: '', role: 'student', password: '' })
    setError('')
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const payload = { ...form }
      if (!payload.password) delete payload.password

      if (editingUser) {
        await api.put(`/users/${editingUser.id}/`, payload)
      } else {
        if (!payload.password) {
          setError("Yangi foydalanuvchi uchun parol kiritish majburiy.")
          return
        }
        await api.post('/users/', payload)
      }
      setShowModal(false)
      loadUsers()
    } catch (err) {
      setError("Saqlashda xatolik yuz berdi. Username takrorlanmaganligini tekshiring.")
    }
  }

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.username.toLowerCase().includes(search.toLowerCase()) || 
                          (u.email && u.email.toLowerCase().includes(search.toLowerCase())) ||
                          (u.first_name && u.first_name.toLowerCase().includes(search.toLowerCase())) ||
                          (u.last_name && u.last_name.toLowerCase().includes(search.toLowerCase()))
    const matchesRole = roleFilter === 'all' || u.role === roleFilter
    return matchesSearch && matchesRole
  })

  return (
    <Page title="Foydalanuvchilar" subtitle="Tizimdagi o'qituvchi, talaba va administratorlarni boshqarish">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 gap-3">
          <input 
            className="w-full max-w-sm rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100" 
            placeholder="Qidirish (ism, email, username)..." 
            value={search} 
            onChange={(e) => setSearch(e.target.value)} 
          />
          <select 
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-cyan-500"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="all">Barcha rollar</option>
            <option value="student">Talabalar</option>
            <option value="teacher">O'qituvchilar</option>
            <option value="admin">Administratorlar</option>
          </select>
        </div>
        <button 
          onClick={handleCreateNew} 
          className="inline-flex items-center gap-2 rounded-md bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-cyan-700 transition"
        >
          <UserPlus size={16} /> Yangi foydalanuvchi
        </button>
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
            <tr>
              <th className="px-6 py-3.5 font-semibold">Foydalanuvchi</th>
              <th className="px-6 py-3.5 font-semibold">Email</th>
              <th className="px-6 py-3.5 font-semibold">Rol</th>
              <th className="px-6 py-3.5 font-semibold">Holat</th>
              <th className="px-6 py-3.5 font-semibold text-right">Amallar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredUsers.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50/50 transition">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="grid size-9 place-items-center rounded-full bg-slate-100 font-semibold text-slate-700">
                      {(u.first_name || u.username)[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{u.first_name || u.last_name ? `${u.first_name} ${u.last_name}` : '-'}</p>
                      <p className="text-xs text-slate-500">@{u.username}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-600">{u.email || '-'}</td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-xs font-medium ${
                    u.role === 'admin' ? 'bg-rose-50 text-rose-700' :
                    u.role === 'teacher' ? 'bg-violet-50 text-violet-700' :
                    'bg-cyan-50 text-cyan-700'
                  }`}>
                    {roleLabel(u.role)}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex size-2 rounded-full bg-emerald-500" />
                  <span className="ml-2 text-xs text-slate-600">Faol</span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button 
                      onClick={() => handleEdit(u)} 
                      className="grid size-8 place-items-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition"
                      title="Tahrirlash"
                    >
                      <Edit size={15} />
                    </button>
                    {u.id !== user.id && (
                      <button 
                        onClick={() => handleDelete(u.id)} 
                        className="grid size-8 place-items-center rounded-md text-rose-500 hover:bg-rose-50 transition"
                        title="O'chirish"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {!filteredUsers.length && (
              <tr>
                <td colSpan="5" className="px-6 py-10 text-center text-slate-400">
                  Foydalanuvchilar topilmadi.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/45 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-xl animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-lg font-semibold text-slate-950 mb-4">
              {editingUser ? "Foydalanuvchini tahrirlash" : "Yangi foydalanuvchi qo'shish"}
            </h3>
            {error && <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block text-sm font-medium text-slate-700">
                Username
                <input 
                  required 
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-cyan-500" 
                  value={form.username} 
                  onChange={(e) => setForm({ ...form, username: e.target.value })} 
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Email
                <input 
                  type="email"
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-cyan-500" 
                  value={form.email} 
                  onChange={(e) => setForm({ ...form, email: e.target.value })} 
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-sm font-medium text-slate-700">
                  Ism
                  <input 
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-cyan-500" 
                    value={form.first_name} 
                    onChange={(e) => setForm({ ...form, first_name: e.target.value })} 
                  />
                </label>
                <label className="block text-sm font-medium text-slate-700">
                  Familiya
                  <input 
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-cyan-500" 
                    value={form.last_name} 
                    onChange={(e) => setForm({ ...form, last_name: e.target.value })} 
                  />
                </label>
              </div>
              <label className="block text-sm font-medium text-slate-700">
                Rol
                <select 
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-cyan-500"
                  value={form.role} 
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                  <option value="student">Talaba</option>
                  <option value="teacher">O'qituvchi</option>
                  <option value="admin">Administrator</option>
                </select>
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Parol {editingUser && <span className="text-xs text-slate-400">(faqat o'zgartirish uchun kiriting)</span>}
                <input 
                  type="password"
                  required={!editingUser}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-cyan-500" 
                  value={form.password} 
                  onChange={(e) => setForm({ ...form, password: e.target.value })} 
                />
              </label>
              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)}
                  className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  Bekor qilish
                </button>
                <button 
                  type="submit"
                  className="rounded-md bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-700 transition"
                >
                  Saqlash
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Page>
  )
}

export default App
