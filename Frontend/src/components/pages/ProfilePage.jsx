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

  const userData = [
    { label: "Name", value: user?.name },
    { label: "Email", value: user?.email },
    { label: "Username", value: user?.sub },
  ]

  return (
    <div>
      <h1 className="font-bold text-xl badge badge-neutral badge-xl">Profile</h1>

      {isAuthenticated && user ? (
        <>
          {userData.map((e) => (
            <p>
              <strong>{e.label}</strong>: {e.value}
            </p>
          ))}
          <div className="flex gap-2 m-2 items-left">
            <LogoutButton />
            <ThemeChooser />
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
