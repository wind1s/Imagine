import { useAuth0 } from "@auth0/auth0-react"
import Auth0ProviderConfigured from "../Auth0ProviderConfigured"
import PageLoader from "../PageLoader"
import LoginButton from "../buttons/LoginButton"
import SignupButton from "../buttons/SignupButton"
import LogoutButton from "../buttons/LogoutButton"
import ThemeChooser from "../ThemeChooser"

const ReactProfilePage = () => {
  const { user, isAuthenticated, isLoading } = useAuth0()

  if (isLoading) return <PageLoader />

  return (
    <div>
      <h1 id="page-title">Profile Page</h1>

      {isAuthenticated && user ? (
        <>
          <div className="flex gap-2 m-2 items-left">
            <LogoutButton />
            <ThemeChooser />
          </div>
          <p id="page-description">
            <strong>Authenticated user</strong>
          </p>
          <h2>Name: {user.name}</h2>
          <span>Email: {user.email}</span>
          <div>
            <span>Decoded ID Token</span>
            <pre>{JSON.stringify(user, null, 2)}</pre>
          </div>
        </>
      ) : (
        <div className="flex gap-2 m-2 items-left">
          <LoginButton />
          <SignupButton />
          <ThemeChooser />
        </div>
      )}
    </div>
  )
}

const ProfilePage = () => (
  <Auth0ProviderConfigured>
    <ReactProfilePage />
  </Auth0ProviderConfigured>
)

export default ProfilePage
