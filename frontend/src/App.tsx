import { useState } from 'react'
import KanbanBoard from './components/KanbanBoard'
import AddJobModal from './components/AddJobModal'
import JobDetailPanel from './components/JobDetailPanel'
import type { Job } from './types/job'

export default function App() {
  const [showAddModal, setShowAddModal] = useState(false)
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)

  return (
    <div style={{ minHeight: '100vh', background: '#f5f7fa', padding: '24px' }}>
      <KanbanBoard
        onJobClick={(job) => setSelectedJob(job)}
        onAddClick={() => setShowAddModal(true)}
      />

      {showAddModal && (
        <AddJobModal onClose={() => setShowAddModal(false)} />
      )}

      {selectedJob && (
        <JobDetailPanel
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
        />
      )}
    </div>
  )
}