import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getJobs, updateStage } from '../api/jobs'
import type { Job, Stage } from '../types/job'
import JobCard from './JobCard'

const STAGES: Stage[] = ['saved', 'applied', 'interview', 'offer', 'rejected']

const STAGE_COLORS: Record<Stage, string> = {
  saved: '#6366f1',
  applied: '#3b82f6',
  interview: '#f59e0b',
  offer: '#10b981',
  rejected: '#ef4444',
}

interface Props {
  onJobClick: (job: Job) => void
  onAddClick: () => void
}

export default function KanbanBoard({ onJobClick, onAddClick }: Props) {
  const queryClient = useQueryClient()
  const { data: jobs = [], isLoading } = useQuery({
    queryKey: ['jobs'],
    queryFn: () => getJobs(),
  })

  const stageMutation = useMutation({
    mutationFn: ({ id, stage }: { id: string; stage: Stage }) =>
      updateStage(id, stage),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['jobs'] }),
  })

  if (isLoading) return <p style={{ padding: 24 }}>Loading...</p>

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 700, color: '#1a56db' }}>JobTrackr</h1>
          <p style={{ fontSize: 13, color: '#64748b' }}>AI-Powered Job Tracker</p>
        </div>
        <button
          onClick={onAddClick}
          style={{
            background: '#1a56db', color: '#fff', border: 'none',
            borderRadius: 8, padding: '10px 20px', fontSize: 14,
            fontWeight: 600, cursor: 'pointer'
          }}
        >
          + Add Job
        </button>
      </div>

      <div style={{ display: 'flex', gap: 16, overflowX: 'auto', paddingBottom: 16 }}>
        {STAGES.map(stage => {
          const stageJobs = jobs.filter(j => j.stage === stage)
          return (
            <div key={stage} style={{
              minWidth: 240, background: '#f8fafc',
              borderRadius: 12, border: '1px solid #e2e8f0', padding: 16
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                <h3 style={{
                  fontSize: 13, fontWeight: 600, textTransform: 'capitalize',
                  color: STAGE_COLORS[stage]
                }}>
                  {stage}
                </h3>
                <span style={{
                  fontSize: 11, background: '#e2e8f0',
                  borderRadius: 10, padding: '2px 8px', color: '#64748b'
                }}>
                  {stageJobs.length}
                </span>
              </div>

              {stageJobs.length === 0 && (
                <p style={{ fontSize: 12, color: '#cbd5e1', textAlign: 'center', marginTop: 20 }}>
                  No jobs
                </p>
              )}

              {stageJobs.map(job => (
                <div key={job.id}>
                  <JobCard job={job} onClick={() => onJobClick(job)} />
                  <select
                    value={job.stage}
                    onChange={e => stageMutation.mutate({ id: job.id, stage: e.target.value as Stage })}
                    style={{
                      width: '100%', fontSize: 11, padding: '4px',
                      borderRadius: 6, border: '1px solid #e2e8f0',
                      marginBottom: 10, color: '#64748b', background: '#fff'
                    }}
                  >
                    {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}