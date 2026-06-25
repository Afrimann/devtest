'use client'
import { apiRequest } from "@/lib/api/api-client"
import { useDeleteAllUsers, useDeleteUser } from "@/lib/hooks/useAuth"

export default function DeleteAllUsers() {
  const deleteUsers = useDeleteAllUsers()
  const deleteUser = useDeleteUser()

  function deleteWorkspaceById(id: string) {
    apiRequest(`/api/workspaces/${id}`, { method: 'DELETE' })
  }

  function deleteHim() {
    deleteUser.mutate(["9b68e74c-29ac-44ad-9de0-58e91bccd86f"])
  }

  return (
    <>
      <button onClick={() => deleteUsers.mutate()}>Delete all users</button>
      <button onClick={deleteHim}>Delete user</button>
      <button onClick={() => deleteWorkspaceById("b556d609-d819-49ca-84ef-e4f107a4abc5")}>
        Delete workspace
      </button>
    </>
  )
}
