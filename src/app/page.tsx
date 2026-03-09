'use client'

import Link from 'next/link'
import { useState } from 'react'

export default function LandingPage() {
  const [projectValue, setProjectValue] = useState(3000)
  const [extraRounds, setExtraRounds] = useState(5)
  const hourlyRate = 75
  const hoursPerRound = 2.5
  const revenueLost = extraRounds * hoursPerRound * hourlyRate

  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="border-b border-gray-800/50 bg-gray-950/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-accent flex items-center justify-center text-white font-bold text-sm">P</div>
            <span className="font-bold text-xl">ProofBoard</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/review/demo" className="text-gray-400 hover:text-white transition text-sm">Live Demo</Link>
            <Link href="/login" className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 transition text-sm font-medium">Start Free</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-16">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-violet-500/30 bg-violet-500/10 text-violet-300 text-sm mb-6">
            🎨 For designers tired of &quot;just one more small change&quot;
          </div>
          <h1 className="text-5xl md:text-6xl font-bold leading-tight mb-6">
            Stop Doing Free Work.<br />
            <span className="text-gradient">Control Your Revisions.</span>
          </h1>
          <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
            Upload proof versions. Client reviews with annotations. After your included rounds, 
            additional revisions auto-generate a change order. <strong className="text-gray-200">Your revision boundary is enforced, not just hoped for.</strong>
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link href="/login" className="px-8 py-3 rounded-lg gradient-accent text-white font-semibold text-lg hover:opacity-90 transition">
              Start Free — 3 Projects
            </Link>
            <Link href="/review/demo" className="px-8 py-3 rounded-lg border border-gray-700 text-gray-300 hover:border-violet-500 hover:text-white transition text-lg">
              See Live Demo →
            </Link>
          </div>
        </div>
      </section>

      {/* The Problem */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-6">The Revision Death Spiral</h2>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <span className="text-2xl">😊</span>
                <div>
                  <p className="font-medium">Round 1:</p>
                  <p className="text-gray-400">&quot;Looks great! Just a few tweaks...&quot;</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-2xl">🤔</span>
                <div>
                  <p className="font-medium">Round 3:</p>
                  <p className="text-gray-400">&quot;Actually, can we try a completely different direction?&quot;</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-2xl">😤</span>
                <div>
                  <p className="font-medium">Round 7:</p>
                  <p className="text-gray-400">&quot;One more small thing — can you go back to version 2 but with the colors from version 5?&quot;</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-2xl">💀</span>
                <div>
                  <p className="font-medium">Round 12:</p>
                  <p className="text-gray-400">&quot;My partner looked at it and we want to start over.&quot;</p>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-gray-900 rounded-2xl border border-red-500/20 p-8">
            <h3 className="text-xl font-bold mb-4 text-red-400">💸 Your Revision Revenue Leak</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-400 block mb-1">Project value ($)</label>
                <input
                  type="range"
                  min={500}
                  max={20000}
                  step={500}
                  value={projectValue}
                  onChange={(e) => setProjectValue(Number(e.target.value))}
                  className="w-full accent-red-500"
                />
                <div className="text-right text-lg font-mono">${projectValue.toLocaleString()}</div>
              </div>
              <div>
                <label className="text-sm text-gray-400 block mb-1">Extra revision rounds (beyond scope)</label>
                <input
                  type="range"
                  min={1}
                  max={15}
                  value={extraRounds}
                  onChange={(e) => setExtraRounds(Number(e.target.value))}
                  className="w-full accent-red-500"
                />
                <div className="text-right text-lg font-mono">{extraRounds} rounds</div>
              </div>
              <div className="border-t border-gray-800 pt-4">
                <div className="flex justify-between text-gray-400">
                  <span>Hours worked for free:</span>
                  <span className="font-mono">{(extraRounds * hoursPerRound).toFixed(1)}h</span>
                </div>
                <div className="flex justify-between text-gray-400">
                  <span>At ${hourlyRate}/hr:</span>
                  <span className="font-mono">${revenueLost.toLocaleString()}</span>
                </div>
                <div className="flex justify-between mt-3 text-xl font-bold text-red-400">
                  <span>Revenue leaked per project:</span>
                  <span>${revenueLost.toLocaleString()}</span>
                </div>
                <p className="text-sm text-gray-500 mt-2">× 10 projects/year = <span className="text-red-400 font-bold">${(revenueLost * 10).toLocaleString()}/year</span> in free work</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">How ProofBoard Works</h2>
        <div className="grid md:grid-cols-4 gap-6">
          {[
            { icon: '📤', title: 'Upload Proof', desc: 'Upload your design version. Images stored securely. Set your revision limit (e.g., 3 rounds included).' },
            { icon: '🔗', title: 'Share Link', desc: 'Client gets a beautiful review page. They annotate, comment, approve or request changes. No login needed.' },
            { icon: '🔢', title: 'Revisions Tracked', desc: 'Each round is numbered. Client sees "Round 2 of 3 included." The boundary is visible and professional.' },
            { icon: '💰', title: 'Auto Change Order', desc: 'After included rounds, ProofBoard auto-generates a change order. Additional revisions require signed approval at your rate.' },
          ].map((step, i) => (
            <div key={i} className="bg-gray-900/50 rounded-xl border border-gray-800 p-6 text-center">
              <div className="text-4xl mb-4">{step.icon}</div>
              <h3 className="font-bold mb-2">{step.title}</h3>
              <p className="text-sm text-gray-400">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Competitor Comparison */}
      <section className="max-w-4xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-8">Save $960+/year vs Enterprise Tools</h2>
        <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
          <div className="grid grid-cols-4 gap-px bg-gray-800">
            <div className="bg-gray-900 p-4 font-medium text-gray-400">Feature</div>
            <div className="bg-gray-900 p-4 text-center font-medium text-gray-400">Filestage<br /><span className="text-red-400">$89/mo</span></div>
            <div className="bg-gray-900 p-4 text-center font-medium text-gray-400">GoProof<br /><span className="text-red-400">$90/mo</span></div>
            <div className="bg-gray-900 p-4 text-center font-medium gradient-accent text-white rounded-t-lg">ProofBoard<br /><span className="text-violet-200">$9/mo</span></div>
          </div>
          {[
            ['Proof uploads', '✅', '✅', '✅'],
            ['Client review page', '✅', '✅', '✅'],
            ['Annotations', '✅', '✅', '✅'],
            ['Version tracking', '✅', '✅', '✅'],
            ['Revision counter', '❌', '❌', '✅'],
            ['Auto change orders', '❌', '❌', '✅'],
            ['View tracking', '✅', '❌', '✅'],
            ['Affordable for solos', '❌', '❌', '✅'],
          ].map(([feature, a, b, c], i) => (
            <div key={i} className="grid grid-cols-4 gap-px bg-gray-800">
              <div className="bg-gray-900 p-3 text-sm">{feature}</div>
              <div className="bg-gray-900 p-3 text-center text-sm">{a}</div>
              <div className="bg-gray-900 p-3 text-center text-sm">{b}</div>
              <div className="bg-gray-900/80 p-3 text-center text-sm">{c}</div>
            </div>
          ))}
        </div>
        <p className="text-center text-gray-500 text-sm mt-4">ProofBoard has the ONE feature enterprise tools don&apos;t: enforced revision boundaries that protect your time.</p>
      </section>

      {/* Who It's For */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-8">Built for Creative Freelancers</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: '🎨', label: 'Graphic Designers' },
            { icon: '🖥️', label: 'Web Designers' },
            { icon: '📸', label: 'Photographers' },
            { icon: '🎬', label: 'Video Editors' },
            { icon: '✏️', label: 'Illustrators' },
            { icon: '📐', label: 'UI/UX Designers' },
            { icon: '🏠', label: 'Interior Designers' },
            { icon: '📦', label: 'Brand Designers' },
          ].map((item, i) => (
            <div key={i} className="bg-gray-900/50 rounded-lg border border-gray-800 p-4 text-center">
              <div className="text-2xl mb-2">{item.icon}</div>
              <p className="text-sm">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="max-w-4xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-8">Simple Pricing</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
            <h3 className="font-bold text-lg mb-1">Free</h3>
            <p className="text-3xl font-bold mb-4">$0<span className="text-sm text-gray-400 font-normal">/mo</span></p>
            <ul className="space-y-2 text-sm text-gray-400 mb-6">
              <li>✅ 3 active projects</li>
              <li>✅ 2 proof versions per project</li>
              <li>✅ Client review page</li>
              <li>✅ View tracking</li>
              <li>⬜ ProofBoard watermark</li>
            </ul>
            <Link href="/login" className="block text-center py-2 rounded-lg border border-gray-700 hover:border-violet-500 transition text-sm">Get Started</Link>
          </div>
          <div className="bg-gray-900 rounded-xl border-2 border-violet-500 p-6 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full gradient-accent text-xs font-bold">MOST POPULAR</div>
            <h3 className="font-bold text-lg mb-1">Pro</h3>
            <p className="text-3xl font-bold mb-4">$9<span className="text-sm text-gray-400 font-normal">/mo</span></p>
            <ul className="space-y-2 text-sm text-gray-400 mb-6">
              <li>✅ Unlimited projects</li>
              <li>✅ Unlimited proof versions</li>
              <li>✅ Revision counter + limit</li>
              <li>✅ Auto change orders</li>
              <li>✅ No watermark</li>
              <li>✅ View analytics</li>
            </ul>
            <Link href="/login" className="block text-center py-2 rounded-lg gradient-accent text-white font-medium text-sm">Start Free Trial</Link>
          </div>
          <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
            <h3 className="font-bold text-lg mb-1">Studio</h3>
            <p className="text-3xl font-bold mb-4">$29<span className="text-sm text-gray-400 font-normal">/mo</span></p>
            <ul className="space-y-2 text-sm text-gray-400 mb-6">
              <li>✅ Everything in Pro</li>
              <li>✅ Team members</li>
              <li>✅ Client branding</li>
              <li>✅ Custom domain</li>
              <li>✅ Priority support</li>
            </ul>
            <Link href="/login" className="block text-center py-2 rounded-lg border border-gray-700 hover:border-violet-500 transition text-sm">Contact Us</Link>
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="max-w-4xl mx-auto px-6 py-16">
        <div className="bg-gray-900/50 rounded-2xl border border-gray-800 p-8 text-center">
          <p className="text-lg italic text-gray-300 mb-4">
            &quot;My client asked for 11 rounds of revisions on a $2,000 logo project. I spent 30+ hours on what should have been 10. 
            If I had ProofBoard, round 4 would have auto-generated a change order and I would have earned $1,500 more.&quot;
          </p>
          <p className="text-gray-500">— Every designer who&apos;s ever freelanced</p>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-6 py-16 text-center">
        <h2 className="text-3xl font-bold mb-4">Your Revisions Have a Number Now.</h2>
        <p className="text-gray-400 mb-8">Stop doing free work. Start getting paid for every round.</p>
        <Link href="/login" className="inline-block px-8 py-3 rounded-lg gradient-accent text-white font-semibold text-lg hover:opacity-90 transition">
          Start Free — No Credit Card
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800/50 py-8 text-center text-gray-500 text-sm">
        <p>© 2026 ProofBoard. Built for designers who value their time.</p>
      </footer>
    </div>
  )
}
