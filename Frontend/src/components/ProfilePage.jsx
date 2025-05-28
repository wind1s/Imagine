import { useAuth0 } from "@auth0/auth0-react"
import React from "react"
import CodeSnippet from "./CodeSnippet"
import PageLayout from "../layout/PageLayout"
import PageLoader from "./PageLoader"

const ReactProfilePage = () => {
  const { user, isAuthenticated, isLoading } = useAuth0()

  if (isLoading) return <PageLoader />
  if (!isAuthenticated) return null
  if (!user) return null

  return (
    <div>
      <h1 id="page-title">Profile Page</h1>
      <div>
        <p id="page-description">
          <span>
            <strong>Authenticated user</strong>
          </span>
        </p>
        <div>
          <div>
            <img src={user.picture} alt="Profile" />
            <div>
              <h2>{user.name}</h2>
              <span>{user.email}</span>
            </div>
          </div>
          <div>
            <CodeSnippet title="Decoded ID Token" code={JSON.stringify(user, null, 2)} />
          </div>
        </div>
      </div>
    </div>
  )
}

const ProfilePage = () => (
  <PageLayout>
    <ReactProfilePage />
  </PageLayout>
)

export default ProfilePage
