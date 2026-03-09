'use client'

import { createClient } from '@/lib/supabase/client'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'

interface Project {
  id: string; name: string; client_name: string
  revision_limit: number; current_round: number; hourly_rate: number
}
interface ProofVersion {
  id: string; version_number: number; file_url: string
  file_name: string; notes: string; status: string
  client_feedback: string | null; created_at: string
}

export default function ReviewPage() {
  const { token } = useParams()
  const supabase = createClient()
  const [project, setProject] = useState<Project | null>(null)
  const [versions, setVersions] = useState<ProofVersion[]>([])
  const [selected, setSelected] = useState<ProofVersion | null>(null)
  const [feedback, setFeedback] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [notFound, setNotFound] = useState(false)

  const isDemo = token === 'demo'

  useEffect(() => {
    if (isDemo) {
      setProject({
        id: 'demo', name: 'Brand Identity — TechStart Inc', client_name: 'Sarah Chen',
        revision_limit: 3, current_round: 4, hourly_rate: 85,
      })
      setVersions([
        { id: '4', version_number: 4, file_url: '', file_name: 'logo-v4-final.png', notes: 'Refined typography + icon spacing. Adjusted gradient per your feedback on v3.', status: 'pending', client_feedback: null, created_at: new Date(Date.now() - 86400000).toISOString() },
        { id: '3', version_number: 3, file_url: '', file_name: 'logo-v3.png', notes: 'New gradient direction + simplified icon. Addressed all v2 feedback.', status: 'changes_requested', client_feedback: 'Love the gradient! Can we try the icon slightly larger? Also my business partner wants to see a version with the text below the icon instead of beside it.', created_at: new Date(Date.now() - 3 * 86400000).toISOString() },
        { id: '2', version_number: 2, file_url: '', file_name: 'logo-v2.png', notes: 'Updated color palette to match brand guidelines. Two layout options.', status: 'changes_requested', client_feedback: 'The blue is too corporate. Can we try a gradient from teal to violet? Also the icon feels too complex — can we simplify?', created_at: new Date(Date.now() - 7 * 86400000).toISOString() },
        { id: '1', version_number: 1, file_url: '', file_name: 'logo-v1-concepts.png', notes: 'Initial concepts: 3 directions — geometric, organic, and typographic. All use the agreed color palette.', status: 'changes_requested', client_feedback: 'I like direction 2 (geometric) but the colors feel off. Can we explore a different palette?', created_at: new Date(Date.now() - 14 * 86400000).toISOString() },
      ])
      setSelected({ id: '4', version_number: 4, file_url: '', file_name: 'logo-v4-final.png', notes: 'Refined typography + icon spacing. Adjusted gradient per your feedback on v3.', status: 'pending', client_feedback: null, created_at: new Date(Date.now() - 86400000).toISOString() })
      return
    }

    loadReview()
  }, [token])

  async function loadReview() {
    const { data: proj } = await supabase.from('projects').select('id,name,client_name,revision_limit,current_round,hourly_rate').eq('token', token).single()
    if (!proj) { setNotFound(true); return }
    setProject(proj)

    // Log view
    await supabase.from('view_events').insert({ project_id: proj.id, ip_address: 'client', user_agent: navigator.userAgent })
    await supabase.from('projects').update({ total_views: (proj as unknown as { total_views: number }).total_views + 1 || 1 }).eq('id', proj.id)

    const { data: vers } = await supabase.from('proof_versions').select('*').eq('project_id', proj.id).order('version_number', { ascending: false })
    setVersions(vers || [])
    if (vers?.[0]) setSelected(vers[0])
  }

  async function submitFeedback(action: 'approved' | 'changes_requested') {
    if (!selected || isDemo) {
      if (isDemo) { alert('This is a demo — in a real project, your feedback would be saved and the designer notified.'); return }
      return
    }

    await supabase.from('proof_versions').update({
      status: action,
      client_feedback: feedback || (action === 'approved' ? 'Approved! Looks great.' : 'Changes requested.'),
    }).eq('id', selected.id)

    setSubmitted(true)
  }

  if (notFound) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <p className="text-4xl mb-4">🔍</p>
        <p className="text-xl font-bold">Project not found</p>
        <p className="text-gray-400">This review link may have expired or been removed.</p>
      </div>
    </div>
  )

  if (!project) return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading...</div>

  const overLimit = project.current_round > project.revision_limit
  const extraRounds = Math.max(0, project.current_round - project.revision_limit)

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <div className="border-b border-gray-800/50 bg-gray-900/50">
        <div className="max-w-5xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400 mb-1">Design Review for</p>
              <h1 className="text-2xl font-bold">{project.name}</h1>
              <p className="text-gray-400 mt-1">Hi {project.client_name} — please review the latest proof below</p>
            </div>
            <div className="text-right">
              <div className={`text-sm px-3 py-1 rounded-full ${overLimit ? 'bg-red-500/20 text-red-300' : 'bg-violet-500/20 text-violet-300'}`}>
                Round {project.current_round} of {project.revision_limit} included
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Over limit banner */}
      {overLimit && (
        <div className="bg-amber-500/10 border-b border-amber-500/30">
          <div className="max-w-5xl mx-auto px-6 py-3">
            <p className="text-amber-300 text-sm">
              ⚠️ This project has exceeded the {project.revision_limit} included revision rounds.
              {extraRounds} additional round(s) may be subject to a change order at ${(project.hourly_rate * 2.5).toFixed(0)}/round.
            </p>
          </div>
        </div>
      )}

      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Main proof view */}
          <div className="md:col-span-2">
            {selected && (
              <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
                {/* Proof display */}
                <div className="bg-gray-800 min-h-[300px] flex items-center justify-center p-8">
                  {selected.file_url ? (
                    selected.file_name?.endsWith('.pdf') ? (
                      <div className="text-center">
                        <p className="text-4xl mb-2">📄</p>
                        <a href={selected.file_url} target="_blank" className="text-violet-400 hover:underline">{selected.file_name}</a>
                      </div>
                    ) : (
                      <img src={selected.file_url} alt={`Version ${selected.version_number}`} className="max-w-full max-h-[500px] object-contain" />
                    )
                  ) : (
                    <div className="text-center text-gray-500">
                      <div className="w-48 h-48 mx-auto bg-gradient-to-br from-violet-500/20 to-pink-500/20 rounded-2xl flex items-center justify-center mb-4">
                        <span className="text-5xl">🎨</span>
                      </div>
                      <p className="font-medium">{selected.file_name}</p>
                      <p className="text-xs mt-1">{isDemo ? 'Demo preview placeholder' : 'Preview'}</p>
                    </div>
                  )}
                </div>
                {/* Notes */}
                <div className="p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <span className={`text-lg font-bold ${selected.version_number > project.revision_limit ? 'text-red-400' : 'text-violet-400'}`}>
                      Version {selected.version_number}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      selected.status === 'approved' ? 'bg-green-500/20 text-green-300' :
                      selected.status === 'changes_requested' ? 'bg-amber-500/20 text-amber-300' :
                      'bg-gray-500/20 text-gray-300'
                    }`}>
                      {selected.status === 'changes_requested' ? 'Changes Requested' : selected.status}
                    </span>
                  </div>
                  <p className="text-gray-400 text-sm">{selected.notes}</p>
                  <p className="text-xs text-gray-600 mt-2">{new Date(selected.created_at).toLocaleDateString()}</p>

                  {/* Client feedback if already submitted */}
                  {selected.client_feedback && (
                    <div className="mt-4 bg-gray-800/50 rounded-lg p-4 border-l-2 border-violet-500">
                      <p className="text-xs text-gray-500 mb-1">Your Feedback:</p>
                      <p className="text-sm">{selected.client_feedback}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Feedback form */}
            {selected && selected.status === 'pending' && !submitted && (
              <div className="mt-6 bg-gray-900 rounded-xl border border-gray-800 p-6">
                <h3 className="font-bold mb-3">Your Feedback</h3>
                <textarea
                  value={feedback}
                  onChange={e => setFeedback(e.target.value)}
                  placeholder="What changes would you like, or approve this version..."
                  rows={4}
                  className="w-full px-4 py-3 rounded-lg bg-gray-800 border border-gray-700 focus:border-violet-500 outline-none text-sm resize-none"
                />
                <div className="flex gap-3 mt-4">
                  <button onClick={() => submitFeedback('approved')}
                    className="px-6 py-2 rounded-lg bg-green-600 hover:bg-green-500 text-white font-medium text-sm transition">
                    ✅ Approve
                  </button>
                  <button onClick={() => submitFeedback('changes_requested')}
                    className="px-6 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-medium text-sm transition">
                    🔄 Request Changes
                  </button>
                </div>
              </div>
            )}

            {submitted && (
              <div className="mt-6 bg-green-500/10 border border-green-500/30 rounded-xl p-6 text-center">
                <p className="text-green-400 text-lg font-bold">✅ Feedback submitted!</p>
                <p className="text-gray-400 text-sm mt-1">Your designer will be notified.</p>
              </div>
            )}
          </div>

          {/* Version sidebar */}
          <div>
            <h2 className="font-bold mb-4">All Versions</h2>
            <div className="space-y-2">
              {versions.map(v => (
                <button key={v.id} onClick={() => { setSelected(v); setSubmitted(false) }}
                  className={`w-full text-left p-3 rounded-lg border transition ${
                    selected?.id === v.id ? 'border-violet-500 bg-violet-500/10' : 'border-gray-800 bg-gray-900 hover:border-gray-700'
                  }`}>
                  <div className="flex items-center justify-between">
                    <span className={`font-bold ${v.version_number > project.revision_limit ? 'text-red-400' : ''}`}>
                      v{v.version_number}
                      {v.version_number > project.revision_limit && ' ⚠️'}
                    </span>
                    <span className="text-xs">
                      {v.status === 'approved' ? '✅' : v.status === 'changes_requested' ? '🔄' : '⏳'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{new Date(v.created_at).toLocaleDateString()}</p>
                </button>
              ))}
            </div>

            {/* Revision meter */}
            <div className="mt-8 bg-gray-900 rounded-xl border border-gray-800 p-5">
              <h3 className="font-bold mb-3 text-sm">Revision Meter</h3>
              <div className="space-y-2">
                {Array.from({ length: Math.max(project.revision_limit, project.current_round) }, (_, i) => i + 1).map(round => (
                  <div key={round} className="flex items-center gap-2">
                    <div className={`w-4 h-4 rounded-full ${
                      round <= project.current_round
                        ? round > project.revision_limit ? 'bg-red-500' : 'bg-violet-500'
                        : 'bg-gray-700'
                    }`} />
                    <span className={`text-xs ${round > project.revision_limit ? 'text-red-400' : 'text-gray-400'}`}>
                      {round <= project.revision_limit ? `Round ${round}` : `Extra +${round - project.revision_limit}`}
                      {round === project.revision_limit && ' (last included)'}
                    </span>
                  </div>
                ))}
              </div>
              {overLimit && (
                <div className="mt-4 pt-3 border-t border-gray-800">
                  <p className="text-xs text-red-400">
                    Additional revision fee: ${(project.hourly_rate * 2.5).toFixed(0)}/round
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Powered by footer */}
      <footer className="border-t border-gray-800/50 py-6 text-center">
        <a href="/" className="text-gray-600 hover:text-gray-400 text-sm transition">
          Powered by <strong>ProofBoard</strong> — Design proof approval with revision control
        </a>
      </footer>
    </div>
  )
}
