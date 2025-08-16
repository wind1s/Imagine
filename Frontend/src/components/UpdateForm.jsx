import { useState } from "react"

const UpdateForm = ({ onSubmit, disabled }) => {
  const [updateData, setUpdateData] = useState({
    name: "",
    visibility: "",
    permission: "",
    username: "",
  })

  const clearData = () => {
    setUpdateData({
      name: "",
      visibility: "",
      permission: "",
      username: "",
    })
  }

  // Validation: visibility and username must both be present or both be empty
  const isUsernamePermissionValid = () => {
    const hasPermission = updateData.permission && updateData.permission !== ""
    const hasUsername = updateData.username && updateData.username !== ""

    // Both must be present or both must be empty
    return (hasPermission && hasUsername) || (!hasPermission && !hasUsername)
  }

  // Check if form has any valid data to submit
  const hasValidData = () => {
    const hasName = updateData.name && updateData.name !== ""
    const hasVisibility = updateData.visibility && updateData.visibility !== ""
    const hasValidUsernamePermission =
      updateData.permission && updateData.username && updateData.username !== ""

    return hasName || hasVisibility || hasValidUsernamePermission
  }

  const usernamePermissionError = !isUsernamePermissionValid()

  return (
    <fieldset
      className="fieldset bg-base-200 border-base-300 rounded-box w-xs border p-4"
      disabled={disabled}
    >
      <label className="label">Change name</label>
      <input
        type="text"
        placeholder="Name"
        value={updateData.name || ""}
        onChange={(e) => setUpdateData((prev) => ({ ...prev, name: e.target.value }))}
        className="input input-bordered"
      />

      <label className="label">Change visibility</label>
      <select
        className={`select `}
        value={updateData.visibility || ""}
        onChange={(e) =>
          setUpdateData((prev) => ({
            ...prev,
            visibility: e.target.value.toLowerCase(),
          }))
        }
      >
        <option value="">Select visibility</option>
        <option value="private">Private</option>
        <option value="shared">Shared</option>
        <option value="public">Public</option>
      </select>

      <label className="label">Add user permissions</label>
      <div className="flex flex-row items-right gap-2">
        <input
          type="text"
          placeholder="Username"
          value={updateData.username || ""}
          onChange={(e) =>
            setUpdateData((prev) => ({
              ...prev,
              username: e.target.value,
            }))
          }
          className={`input input-bordered ${usernamePermissionError ? "input-error" : ""}`}
        />
        <select
          className="select"
          value={updateData.permission || ""}
          onChange={(e) =>
            setUpdateData((prev) => ({
              ...prev,
              permission: e.target.value.toLowerCase(),
            }))
          }
        >
          <option value="">Select permission</option>
          <option value="none">None</option>
          <option value="read">Read</option>
          <option value="write">Write</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      {usernamePermissionError && (
        <div className="alert alert-error mt-2 py-2">
          <span className="text-sm">Permission and username must be provided together</span>
        </div>
      )}

      <button onClick={clearData} className="btn btn-md btn-secondary text-secondary-content mt-4">
        Clear
      </button>
      <button
        onClick={() => {
          onSubmit(updateData)
          clearData()
        }}
        disabled={usernamePermissionError || !hasValidData()}
        className="btn btn-md btn-secondary text-secondary-content mt-1"
      >
        Update
      </button>
    </fieldset>
  )
}

export default UpdateForm
