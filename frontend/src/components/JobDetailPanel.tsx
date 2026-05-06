import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateNotes, scoreJob, deleteJob } from '../api/jobs'
import type { Job } from '../types/job'

interface Props {
  job: Job
  onClose: () => void
}

export default function JobDetailPanel({ job, onClose }: Props) {
  const queryClient = useQueryClient()
  const [notes, setNotes] = useState(job.notes || '')
  const [userSkills, setUserSkills] = useState('')
  const [scoring, setScoring] = useState(false)
  const [scoreResult, setScoreResult] = useState<{ score: number; gaps: string[] } | null>(
    job.match_score !== undefined && job.match_score !== null
      ? { score: job.match_score, gaps: job.match_gaps }
      : null
  )

  const queryClient2 = useQueryClient()

  const notesMutation = useMutation({
    mutationFn: () => updateNotes(job.id, notes),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['jobs'] })
  })

  const deleteMutation = useMutation({
    mutationFn: () => deleteJob(job.id),
    onSuccess: () => {
      queryClient2.invalidateQueries({ queryKey: ['jobs'] })
      onClose()
    }
  })

  const handleScore = async () => {
    if (!userSkills.trim()) return
    setScoring(true)
    try {
      const skills = userSkills.split(',').map(s => s.trim()).filter(Boolean)
      const result = await scoreJob(job.id, skills)
      setScoreResult(result)
      queryClient.invalidateQueries({ queryKey: ['jobs'] })
    } catch {
      alert('Scoring failed. Try again.')
    }
    setScoring(false)
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
      display: 'flex', justifyContent: 'flex-end', zIndex: 100
    }}>
      <div style={{
        width: '100%', maxWidth: 460, background: '#fff',
        height: '100vh', overflowY: 'auto', padding: 28,
        boxShadow: '-4px 0 24px rgba(0,0,0,0.1)'
      }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#1e293b' }}>{job.title}</h2>
            <p style={{ fontSize: 13, color: '#64748b' }}>
              {job.company} {job.location ? `· ${job.location}` : ''}
            </p>
          </div>
          <button onClick={onClose} style={{
            background: 'none', border: 'none', fontSize: 22,
            cursor: 'pointer', color: '#64748b'
          }}>×</button>
        </div>

        {/* Info Pills */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
          {job.salary && (
            <span style={{ fontSize: 12, padding: '4px 10px', background: '#d1fae5', color: '#065f46', borderRadius: 20 }}>
              {job.salary}
            </span>
          )}
          <span style={{ fontSize: 12, padding: '4px 10px', background: '#e0f2fe', color: '#0369a1', borderRadius: 20, textTransform: 'capitalize' }}>
            {job.stage}
          </span>
        </div>

        {/* Description */}
        {job.description && (
          <div style={{ marginBottom: 20 }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 6 }}>Description</p>
            <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.6 }}>{job.description}</p>
          </div>
        )}

        {/* Skills */}
        {job.skills.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 6 }}>Required Skills</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {job.skills.map(skill => (
                <span key={skill} style={{
                  fontSize: 11, padding: '3px 8px',
                  background: '#f1f5f9', borderRadius: 4, color: '#475569'
                }}>
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* AI Score Section */}
        <div style={{ marginBottom: 20, padding: 16, background: '#f8fafc', borderRadius: 10 }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: '#1a56db', marginBottom: 10 }}>
            🤖 AI Fit Score
          </p>

          {scoreResult ? (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                <div style={{
                  fontSize: 28, fontWeight: 700,
                  color: scoreResult.score >= 70 ? '#10b981' : scoreResult.score >= 40 ? '#f59e0b' : '#ef4444'
                }}>
                  {scoreResult.score}%
                </div>
                <div style={{ fontSize: 13, color: '#64748b' }}>match with your skills</div>
              </div>
              {scoreResult.gaps.length > 0 && (
                <div>
                  <p style={{ fontSize: 11, fontWeight: 600, color: '#374151', marginBottom: 4 }}>Missing skills:</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {scoreResult.gaps.map(gap => (
                      <span key={gap} style={{
                        fontSize: 11, padding: '2px 8px',
                        background: '#fee2e2', color: '#991b1b', borderRadius: 20
                      }}>
                        {gap}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <button
                onClick={() => setScoreResult(null)}
                style={{ fontSize: 11, color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer', marginTop: 8 }}
              >
                Re-score
              </button>
            </div>
          ) : (
            <div>
              <input
                value={userSkills}
                onChange={e => setUserSkills(e.target.value)}
                placeholder="Your skills e.g. React, Python, MongoDB"
                style={{
                  width: '100%', padding: '8px 12px', borderRadius: 8,
                  border: '1px solid #e2e8f0', fontSize: 13,
                  marginBottom: 8, boxSizing: 'border-box', outline: 'none'
                }}
              />
              <button
                onClick={handleScore}
                disabled={scoring}
                style={{
                  width: '100%', background: '#1a56db', color: '#fff',
                  border: 'none', borderRadius: 8, padding: '8px',
                  fontSize: 13, fontWeight: 600, cursor: 'pointer'
                }}
              >
                {scoring ? 'Scoring...' : 'Score My Fit'}
              </button>
            </div>
          )}
        </div>

        {/* Notes */}
        <div style={{ marginBottom: 20 }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 6 }}>Notes</p>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Add your notes here..."
            rows={4}
            style={{
              width: '100%', padding: '8px 12px', borderRadius: 8,
              border: '1px solid #e2e8f0', fontSize: 13,
              resize: 'vertical', boxSizing: 'border-box', outline: 'none'
            }}
          />
          <button
            onClick={() => notesMutation.mutate()}
            disabled={notesMutation.isPending}
            style={{
              marginTop: 6, background: '#f1f5f9', border: '1px solid #e2e8f0',
              borderRadius: 8, padding: '8px 16px', fontSize: 13,
              cursor: 'pointer', fontWeight: 600
            }}
          >
            {notesMutation.isPending ? 'Saving...' : 'Save Notes'}
          </button>
        </div>

        {/* Delete */}
        <button
          onClick={() => deleteMutation.mutate()}
          disabled={deleteMutation.isPending}
          style={{
            width: '100%', background: '#fff', color: '#ef4444',
            border: '1px solid #ef4444', borderRadius: 8,
            padding: '10px', fontSize: 13, fontWeight: 600, cursor: 'pointer'
          }}
        >
          {deleteMutation.isPending ? 'Deleting...' : 'Delete Job'}
        </button>
      </div>
    </div>
  )
}