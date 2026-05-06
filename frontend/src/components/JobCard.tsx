import type { Job } from '../types/job'

interface Props {
  job: Job
  onClick: () => void
}

export default function JobCard({ job, onClick }: Props) {
  return (
    <div
      onClick={onClick}
      style={{
        background: '#fff',
        border: '1px solid #e2e8f0',
        borderRadius: 10,
        padding: '12px',
        marginBottom: 10,
        cursor: 'pointer',
        transition: 'box-shadow 0.2s',
      }}
      onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)')}
      onMouseLeave={e => (e.currentTarget.style.boxShadow = 'none')}
    >
      <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', marginBottom: 2 }}>
        {job.title}
      </div>
      <div style={{ fontSize: 12, color: '#64748b', marginBottom: 8 }}>
        {job.company} {job.location ? `· ${job.location}` : ''}
      </div>

      {job.salary && (
        <div style={{ fontSize: 11, color: '#10b981', marginBottom: 6 }}>
          {job.salary}
        </div>
      )}

      {job.match_score !== null && job.match_score !== undefined && (
        <div style={{
          display: 'inline-block',
          fontSize: 11,
          fontWeight: 600,
          padding: '2px 8px',
          borderRadius: 20,
          background: job.match_score >= 70 ? '#d1fae5' : job.match_score >= 40 ? '#fef3c7' : '#fee2e2',
          color: job.match_score >= 70 ? '#065f46' : job.match_score >= 40 ? '#92400e' : '#991b1b',
        }}>
          {job.match_score}% match
        </div>
      )}

      {job.skills.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 8 }}>
          {job.skills.slice(0, 3).map(skill => (
            <span key={skill} style={{
              fontSize: 10, padding: '2px 6px',
              background: '#f1f5f9', borderRadius: 4, color: '#475569'
            }}>
              {skill}
            </span>
          ))}
          {job.skills.length > 3 && (
            <span style={{ fontSize: 10, color: '#94a3b8' }}>
              +{job.skills.length - 3}
            </span>
          )}
        </div>
      )}
    </div>
  )
}