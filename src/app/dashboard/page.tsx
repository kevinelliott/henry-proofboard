'use client'

import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

interface Project {
  id: string
  name: string
  client_name: string
  client_email: string
  status: 'active' | 'approved' | 'archived'
  revision_limit: number
  current_round: number
  hourly_rate: number
  created_at: string
  token: string
  total_views: number
}

export default function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [showNew, setShowNew] = useState(false)
  const [newProject, setNewProject] = useState({ name: '', client_name: '', client_email: '', revision_limit: 3, hourly_rate: 75 })
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    loadProjects()
  }, [])

  async function loadProjects() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    const { data } = await supabase.from('projects').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
    setProjects(data || [])
    setLoading(false)
  }

  async function createProject(e: React.FormEvent) {
    e.preventDefault()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const token = crypto.randomUUID().split('-')[0]
    const { error } = await supabase.from('projects').insert({
      user_id: user.id,
      name: newProject.name,
      client_name: newProject.client_name,
      client_email: newProject.client_email,
      revision_limit: newProject.revision_limit,
      hourly_rate: newProject.hourly_rate,
      current_round: 0,
      status: 'active',
      token,
      total_views: 0,
    })
    if (!error) {
      setShowNew(false)
      setNewProject({ name: '', client_name: '', client_email: '', revision_limit: 3, hourly_rate: 75 })
      loadProjects()
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/')
  }

  const statusColors: Record<string, string> = {
    active: 'bg-violet-500/20 text-violet-300',
    approved: 'bg-green-500/20 text-green-300',
    archived: 'bg-gray-500/20 text-gray-400',
  }

  return (
    <div className="min-h-screen">
      <nav className="border-b border-gray-800/50 bg-gray-950/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-accent flex items-center justify-center text-white font-bold text-sm">P</div>
            <span className="font-bold text-xl">ProofBoard</span>
          </div>
          <button onClick={handleSignOut} className="text-sm text-gray-400 hover:text-white">Sign Out</button>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Projects</h1>
            <p className="text-gray-400">Manage your design proofs and revision cycles</p>
          </div>
          <button onClick={() => setShowNew(true)} className="px-4 py-2 rounded-lg gradient-accent text-white font-medium text-sm">
            + New Project
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
            <p className="text-sm text-gray-400">Active Projects</p>
            <p className="text-2xl font-bold">{projects.filter(p => p.status === 'active').length}</p>
          </div>
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
            <p className="text-sm text-gray-400">Total Views</p>
            <p className="text-2xl font-bold">{projects.reduce((s, p) => s + (p.total_views || 0), 0)}</p>
          </div>
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
            <p className="text-sm text-gray-400">Approved</p>
            <p className="text-2xl font-bold text-green-400">{projects.filter(p => p.status === 'approved').length}</p>
          </div>
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
            <p className="text-sm text-gray-400">Revenue Protected</p>
            <p className="text-2xl font-bold text-violet-400">
              ${projects.reduce((s, p) => {
                const extra = Math.max(0, p.current_round - p.revision_limit)
                return s + extra * 2.5 * p.hourly_rate
              }, 0).toLocaleString()}
            </p>
          </div>
        </div>

        {/* New Project Form */}
        {showNew && (
          <div className="bg-gray-900 rounded-xl border border-violet-500/30 p-6 mb-8">
            <h2 className="text-lg font-bold mb-4">New Project</h2>
            <form onSubmit={createProject} className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-400 block mb-1">Project Name</label>
                <input value={newProject.name} onChange={e => setNewProject({...newProject, name: e.target.value})} required
                  placeholder="Brand Identity — Acme Co"
                  className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 focus:border-violet-500 outline-none text-sm" />
              </div>
              <div>
                <label className="text-sm text-gray-400 block mb-1">Client Name</label>
                <input value={newProject.client_name} onChange={e => setNewProject({...newProject, client_name: e.target.value})} required
                  className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 focus:border-violet-500 outline-none text-sm" />
              </div>
              <div>
                <label className="text-sm text-gray-400 block mb-1">Client Email</label>
                <input type="email" value={newProject.client_email} onChange={e => setNewProject({...newProject, client_email: e.target.value})} required
                  className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 focus:border-violet-500 outline-none text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-400 block mb-1">Revision Rounds Included</label>
                  <input type="number" min={1} max={10} value={newProject.revision_limit} onChange={e => setNewProject({...newProject, revision_limit: Number(e.target.value)})}
                    className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 focus:border-violet-500 outline-none text-sm" />
                </div>
                <div>
                  <label className="text-sm text-gray-400 block mb-1">Hourly Rate ($)</label>
                  <input type="number" min={10} value={newProject.hourly_rate} onChange={e => setNewProject({...newProject, hourly_rate: Number(e.target.value)})}
                    className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 focus:border-violet-500 outline-none text-sm" />
                </div>
              </div>
              <div className="md:col-span-2 flex gap-3">
                <button type="submit" className="px-6 py-2 rounded-lg gradient-accent text-white font-medium text-sm">Create Project</button>
                <button type="button" onClick={() => setShowNew(false)} className="px-6 py-2 rounded-lg border border-gray-700 text-gray-400 text-sm">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* Project List */}
        {loading ? (
          <p className="text-gray-500 text-center py-12">Loading...</p>
        ) : projects.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            <p className="text-4xl mb-4">🎨</p>
            <p className="text-lg">No projects yet</p>
            <p className="text-sm">Create your first project to start collecting proof approvals</p>
          </div>
        ) : (
          <div className="space-y-3">
            {projects.map(p => (
              <Link key={p.id} href={`/project/${p.id}`}
                className="block bg-gray-900 rounded-xl border border-gray-800 hover:border-violet-500/50 p-5 transition">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-bold">{p.name}</h3>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[p.status]}`}>{p.status}</span>
                    </div>
                    <p className="text-sm text-gray-400">{p.client_name} · {p.client_email}</p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-4">
                      <div>
                        <p className="text-sm text-gray-400">Round</p>
                        <p className={`font-bold ${p.current_round > p.revision_limit ? 'text-red-400' : 'text-violet-400'}`}>
                          {p.current_round} / {p.revision_limit}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-400">Views</p>
                        <p className="font-bold">{p.total_views || 0}</p>
                      </div>
                    </div>
                    {p.current_round > p.revision_limit && (
                      <p className="text-xs text-red-400 mt-1">⚠️ {p.current_round - p.revision_limit} extra round(s) — change order needed</p>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
