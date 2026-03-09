'use client'

import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState, useRef } from 'react'

interface Project {
  id: string; name: string; client_name: string; client_email: string
  status: string; revision_limit: number; current_round: number
  hourly_rate: number; token: string; total_views: number
}
interface ProofVersion {
  id: string; project_id: string; version_number: number
  file_url: string; file_name: string; notes: string
  status: 'pending' | 'approved' | 'changes_requested'
  client_feedback: string | null; created_at: string
}
interface ViewEvent {
  id: string; project_id: string; viewed_at: string; ip_address: string; user_agent: string
}

export default function ProjectPage() {
  const { id } = useParams()
  const router = useRouter()
  const supabase = createClient()
  const fileInput = useRef<HTMLInputElement>(null)

  const [project, setProject] = useState<Project | null>(null)
  const [versions, setVersions] = useState<ProofVersion[]>([])
  const [views, setViews] = useState<ViewEvent[]>([])
  const [uploading, setUploading] = useState(false)
  const [notes, setNotes] = useState('')
  const [showChangeOrder, setShowChangeOrder] = useState(false)

  useEffect(() => { loadAll() }, [id])

  async function loadAll() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    const { data: proj } = await supabase.from('projects').select('*').eq('id', id).eq('user_id', user.id).single()
    if (!proj) { router.push('/dashboard'); return }
    setProject(proj)

    const { data: vers } = await supabase.from('proof_versions').select('*').eq('project_id', id).order('version_number', { ascending: false })
    setVersions(vers || [])

    const { data: viewData } = await supabase.from('view_events').select('*').eq('project_id', id as string).order('viewed_at', { ascending: false }).limit(20)
    setViews(viewData || [])
  }

  async function uploadProof(file: File) {
    if (!project) return
    setUploading(true)

    const newVersion = (versions[0]?.version_number || 0) + 1
    const filePath = `${project.id}/${newVersion}-${file.name}`

    const { error: uploadErr } = await supabase.storage.from('proofs').upload(filePath, file)
    if (uploadErr) { alert('Upload failed: ' + uploadErr.message); setUploading(false); return }

    const { data: { publicUrl } } = supabase.storage.from('proofs').getPublicUrl(filePath)

    await supabase.from('proof_versions').insert({
      project_id: project.id,
      version_number: newVersion,
      file_url: publicUrl,
      file_name: file.name,
      notes: notes || `Version ${newVersion}`,
      status: 'pending',
    })

    await supabase.from('projects').update({ current_round: newVersion }).eq('id', project.id)

    setNotes('')
    setUploading(false)
    loadAll()
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file) uploadProof(file)
  }

  const reviewUrl = typeof window !== 'undefined' ? `${window.location.origin}/review/${project?.token}` : ''
  const overLimit = project ? project.current_round > project.revision_limit : false
  const extraRounds = project ? Math.max(0, project.current_round - project.revision_limit) : 0
  const changeOrderAmount = project ? extraRounds * 2.5 * project.hourly_rate : 0

  const statusIcons: Record<string, string> = { pending: '⏳', approved: '✅', changes_requested: '🔄' }

  if (!project) return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading...</div>

  return (
    <div className="min-h-screen">
      <nav className="border-b border-gray-800/50 bg-gray-950/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-gray-400 hover:text-white">← Back</Link>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg gradient-accent flex items-center justify-center text-white font-bold text-sm">P</div>
              <span className="font-bold">{project.name}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => { navigator.clipboard.writeText(reviewUrl); alert('Review link copied!') }}
              className="px-3 py-1.5 rounded-lg bg-gray-800 border border-gray-700 text-sm hover:border-violet-500 transition">
              📋 Copy Review Link
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Project Header */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
            <p className="text-sm text-gray-400 mb-1">Revision Progress</p>
            <div className="flex items-end gap-2">
              <span className={`text-3xl font-bold ${overLimit ? 'text-red-400' : 'text-violet-400'}`}>{project.current_round}</span>
              <span className="text-gray-500 text-lg">/ {project.revision_limit} included</span>
            </div>
            {overLimit && (
              <p className="text-red-400 text-sm mt-2">⚠️ {extraRounds} round(s) over limit</p>
            )}
            <div className="mt-3 h-2 bg-gray-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${overLimit ? 'bg-red-500' : 'bg-violet-500'}`}
                style={{ width: `${Math.min(100, (project.current_round / project.revision_limit) * 100)}%` }}
              />
            </div>
          </div>
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
            <p className="text-sm text-gray-400 mb-1">Client</p>
            <p className="font-bold text-lg">{project.client_name}</p>
            <p className="text-gray-400 text-sm">{project.client_email}</p>
            <p className="text-gray-500 text-sm mt-2">Total views: {project.total_views || 0}</p>
          </div>
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
            <p className="text-sm text-gray-400 mb-1">Review Link</p>
            <p className="text-sm font-mono text-violet-400 break-all">{reviewUrl}</p>
            <p className="text-gray-500 text-xs mt-2">Share with your client — no login required</p>
          </div>
        </div>

        {/* Change Order Alert */}
        {overLimit && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-red-400 text-lg">🚨 Revision Limit Exceeded</h3>
                <p className="text-gray-400 text-sm mt-1">
                  Client has used {project.current_round} rounds ({extraRounds} beyond the {project.revision_limit} included).
                  At ${project.hourly_rate}/hr × 2.5 hrs/round, additional revisions = <strong className="text-red-400">${changeOrderAmount.toLocaleString()}</strong>
                </p>
              </div>
              <button onClick={() => setShowChangeOrder(true)}
                className="px-4 py-2 rounded-lg bg-red-500 text-white font-medium text-sm hover:bg-red-400 transition whitespace-nowrap">
                Generate Change Order
              </button>
            </div>
          </div>
        )}

        {/* Change Order Modal */}
        {showChangeOrder && (
          <div className="bg-gray-900 rounded-xl border border-red-500/30 p-8 mb-8">
            <h3 className="text-xl font-bold mb-4">📋 Change Order — Additional Revisions</h3>
            <div className="bg-gray-800 rounded-lg p-6 font-mono text-sm space-y-3">
              <p><strong>Project:</strong> {project.name}</p>
              <p><strong>Client:</strong> {project.client_name}</p>
              <p><strong>Date:</strong> {new Date().toLocaleDateString()}</p>
              <hr className="border-gray-700" />
              <p><strong>Original Agreement:</strong> {project.revision_limit} revision rounds included</p>
              <p><strong>Rounds Completed:</strong> {project.current_round}</p>
              <p><strong>Additional Rounds:</strong> {extraRounds}</p>
              <hr className="border-gray-700" />
              <p><strong>Rate:</strong> ${project.hourly_rate}/hr × 2.5 hrs/round</p>
              <p><strong>Additional Revision Fee:</strong> ${(project.hourly_rate * 2.5).toFixed(0)} per round</p>
              <p className="text-lg"><strong>Total Due for Extra Revisions: <span className="text-red-400">${changeOrderAmount.toLocaleString()}</span></strong></p>
              <hr className="border-gray-700" />
              <p className="text-gray-400">Future revisions beyond the included {project.revision_limit} rounds will be billed at ${(project.hourly_rate * 2.5).toFixed(0)} per round.</p>
              <p className="text-gray-400 mt-4">Client Signature: ___________________________ Date: ___________</p>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => window.print()} className="px-4 py-2 rounded-lg gradient-accent text-white font-medium text-sm">🖨️ Print / Save PDF</button>
              <button onClick={() => setShowChangeOrder(false)} className="px-4 py-2 rounded-lg border border-gray-700 text-gray-400 text-sm">Close</button>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-8">
          {/* Left: Upload + Versions */}
          <div className="md:col-span-2 space-y-6">
            {/* Upload */}
            <div
              className="bg-gray-900 rounded-xl border-2 border-dashed border-gray-700 hover:border-violet-500 p-8 text-center transition cursor-pointer"
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => fileInput.current?.click()}
            >
              <input ref={fileInput} type="file" accept="image/*,.pdf" className="hidden"
                onChange={(e) => { if (e.target.files?.[0]) uploadProof(e.target.files[0]) }} />
              {uploading ? (
                <p className="text-violet-400">Uploading...</p>
              ) : (
                <>
                  <p className="text-3xl mb-2">📤</p>
                  <p className="font-medium">Drop proof file here or click to upload</p>
                  <p className="text-sm text-gray-500 mt-1">PNG, JPG, PDF — This will be Round {(versions[0]?.version_number || 0) + 1}</p>
                </>
              )}
            </div>
            <div>
              <input value={notes} onChange={e => setNotes(e.target.value)} placeholder="Notes for this version (optional)"
                className="w-full px-4 py-2 rounded-lg bg-gray-800 border border-gray-700 focus:border-violet-500 outline-none text-sm" />
            </div>

            {/* Versions */}
            <div>
              <h2 className="text-xl font-bold mb-4">Proof Versions</h2>
              {versions.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No proofs uploaded yet. Upload your first version above.</p>
              ) : (
                <div className="space-y-3">
                  {versions.map(v => (
                    <div key={v.id} className={`bg-gray-900 rounded-xl border p-5 ${
                      v.version_number > project.revision_limit ? 'border-red-500/30' : 'border-gray-800'
                    }`}>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <span className={`text-xl font-bold ${
                            v.version_number > project.revision_limit ? 'text-red-400' : 'text-violet-400'
                          }`}>v{v.version_number}</span>
                          <span className="text-sm">
                            {statusIcons[v.status]} {v.status.replace('_', ' ')}
                          </span>
                          {v.version_number > project.revision_limit && (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/20 text-red-300">EXTRA</span>
                          )}
                        </div>
                        <span className="text-xs text-gray-500">{new Date(v.created_at).toLocaleDateString()}</span>
                      </div>
                      {v.file_url && (
                        <div className="mb-3 bg-gray-800 rounded-lg overflow-hidden">
                          {v.file_name?.endsWith('.pdf') ? (
                            <div className="p-4 text-center">
                              <a href={v.file_url} target="_blank" className="text-violet-400 hover:underline">📄 {v.file_name}</a>
                            </div>
                          ) : (
                            <img src={v.file_url} alt={`Version ${v.version_number}`} className="w-full max-h-64 object-contain" />
                          )}
                        </div>
                      )}
                      <p className="text-sm text-gray-400">{v.notes}</p>
                      {v.client_feedback && (
                        <div className="mt-3 bg-gray-800/50 rounded-lg p-3 border-l-2 border-violet-500">
                          <p className="text-xs text-gray-500 mb-1">Client Feedback:</p>
                          <p className="text-sm">{v.client_feedback}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Activity */}
          <div>
            <h2 className="text-xl font-bold mb-4">Activity</h2>
            <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
              {views.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-4">No views yet. Share the review link with your client.</p>
              ) : (
                <div className="space-y-3">
                  {views.map(v => (
                    <div key={v.id} className="text-sm border-b border-gray-800 pb-2 last:border-0">
                      <p className="text-violet-400">👁️ Client viewed proofs</p>
                      <p className="text-xs text-gray-500">{new Date(v.viewed_at).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Revision Timeline */}
            <h2 className="text-xl font-bold mt-8 mb-4">Revision Timeline</h2>
            <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
              {Array.from({ length: Math.max(project.revision_limit, project.current_round) }, (_, i) => i + 1).map(round => (
                <div key={round} className="flex items-center gap-3 py-2 border-b border-gray-800 last:border-0">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    round <= project.current_round
                      ? round > project.revision_limit
                        ? 'bg-red-500 text-white'
                        : 'bg-violet-500 text-white'
                      : 'bg-gray-800 text-gray-500'
                  }`}>{round}</div>
                  <span className={`text-sm ${
                    round > project.revision_limit ? 'text-red-400' : round <= project.current_round ? 'text-gray-300' : 'text-gray-600'
                  }`}>
                    {round <= project.revision_limit ? `Round ${round}` : `Extra Round ${round - project.revision_limit}`}
                    {round === project.revision_limit && ' (last included)'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
