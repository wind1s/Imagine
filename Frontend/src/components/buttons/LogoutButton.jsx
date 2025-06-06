import { useAuth0 } from "@auth0/auth0-react"

const LogoutButton = () => {
  const { logout } = useAuth0()
  const handleLogout = () => {
    logout({
      logoutParams: {
        returnTo: window.location.origin,
      },
    })
  }

  return (
    <button className="btn btn-secondary link link-hover" onClick={handleLogout}>
      Log out
    </button>
  )
}

export default LogoutButton
