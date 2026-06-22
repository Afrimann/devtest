import TeamHeader from '@/features/workspace/TeamHeader'
import TeamPage from '@/features/workspace/team/TeamPage'

export default function Team() {
  return (
    <>
      <TeamHeader />
      <div className="flex-1 overflow-y-auto" style={{ backgroundColor: '#f9fafb' }}>
        <TeamPage />
      </div>
    </>
  )
}
