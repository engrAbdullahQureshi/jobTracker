import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { scrapeJob, createJob } from '../api/jobs'
import type { Job } from '../types/job'

interface Props {
  onClose: () => void
}

export default function AddJobModal({ onClose }: Props) {
  const queryClient = useQueryClient()
  const [url, setUrl] = useState('')
  const [scraping, setScraping] = useState(false)
  const [form, setForm] = useState<Partial<Job>>({
    title: '', company: '', location: '', salary: '', description: '', skills: [], stage: 'saved'
  })
  const [skillInput, setSkillInput] = useState('')
  const [error, setError] = useState('')

  const saveMutation = useMutation({
    mutationFn: createJob,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] })
      onClose()
    }
  })

  const handleScrape = async () => {
    if (!url) return
    setScraping(true)
    setError('')
    try {
      const data = await scrapeJob(url)
      setForm({ ...data, stage: 'saved' })
    } catch {
      setError('Could not scrape this URL. Fill in manually.')
    }
    setScraping(false)
  }

  const handleSave = () => {
    if (!form.title || !form.company) {
      setError('Title and company are required.')
      return
    }
    saveMutation.mutate(form)
  }

  const addSkill = () => {
    if (!skillInput.trim()) return
    setForm(f => ({ ...f, skills: [...(f.skills || []), skillInput.trim()] }))
    setSkillInput('')
  }

  const removeSkill = (skill: string) => {
    setForm(f => ({ ...f, skills: (f.skills || []).filter(s => s !== skill) }))
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100
    }}>
      <div style={{
        background: '#fff', borderRadius: 14, padding: 28,
        width: '100%', maxWidth: 520, maxHeight: '90vh', overflowY: 'auto'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#1e293b' }}>Add Job</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#64748b' }}>×</button>
        </div>

        {/* URL Scraper */}
        <div style={{ marginBottom: 20, padding: 16, background: '#f0f7ff', borderRadius: 10 }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: '#1a56db', marginBottom: 8 }}>
            ✨ Auto-fill from URL
          </p>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              value={url}
              onChange={e => setUrl(e.target.value)}
              placeholder="Paste job posting URL..."
              style={{
                flex: 1, padding: '8px 12px', borderRadius: 8,
                border: '1px solid #bfdbfe', fontSize: 13, outline: 'none'
              }}
            />
            <button
              onClick={handleScrape}
              disabled={scraping}
              style={{
                background: '#1a56db', color: '#fff', border: 'none',
                borderRadius: 8, padding: '8px 16px', fontSize: 13,
                fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap'
              }}
            >
              {scraping ? 'Scraping...' : 'Auto Fill'}
            </button>
          </div>
        </div>

        {error && <p style={{ color: '#ef4444', fontSize: 12, marginBottom: 12 }}>{error}</p>}

        {/* Form Fields */}
        {[
          { label: 'Job Title *', key: 'title', placeholder: 'e.g. Full Stack Engineer' },
          { label: 'Company *', key: 'company', placeholder: 'e.g. Acme Corp' },
          { label: 'Location', key: 'location', placeholder: 'e.g. Remote' },
          { label: 'Salary', key: 'salary', placeholder: 'e.g. $80k-$100k' },
        ].map(({ label, key, placeholder }) => (
          <div key={key} style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 4 }}>
              {label}
            </label>
            <input
              value={(form as Record<string, unknown>)[key] as string || ''}
              onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
              placeholder={placeholder}
              style={{
                width: '100%', padding: '8px 12px', borderRadius: 8,
                border: '1px solid #e2e8f0', fontSize: 13, outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>
        ))}

        {/* Skills */}
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 4 }}>
            Skills
          </label>
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <input
              value={skillInput}
              onChange={e => setSkillInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addSkill()}
              placeholder="Type skill + Enter"
              style={{
                flex: 1, padding: '8px 12px', borderRadius: 8,
                border: '1px solid #e2e8f0', fontSize: 13, outline: 'none'
              }}
            />
            <button onClick={addSkill} style={{
              background: '#f1f5f9', border: '1px solid #e2e8f0',
              borderRadius: 8, padding: '8px 12px', cursor: 'pointer', fontSize: 13
            }}>Add</button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {(form.skills || []).map(skill => (
              <span key={skill} style={{
                fontSize: 11, padding: '3px 8px', background: '#e0f2fe',
                borderRadius: 20, color: '#0369a1', display: 'flex', alignItems: 'center', gap: 4
              }}>
                {skill}
                <span onClick={() => removeSkill(skill)} style={{ cursor: 'pointer', fontWeight: 700 }}>×</span>
              </span>
            ))}
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={saveMutation.isPending}
          style={{
            width: '100%', background: '#1a56db', color: '#fff',
            border: 'none', borderRadius: 8, padding: '12px',
            fontSize: 14, fontWeight: 600, cursor: 'pointer', marginTop: 8
          }}
        >
          {saveMutation.isPending ? 'Saving...' : 'Save Job'}
        </button>
      </div>
    </div>
  )
}