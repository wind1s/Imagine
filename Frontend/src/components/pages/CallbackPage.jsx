import { useAuth0 } from "@auth0/auth0-react"
import Auth0ProviderConfigured from "../Auth0ProviderConfigured"

const ReactCallbackPage = () => {
  const { error } = useAuth0()

  if (error) {
    return (
      <div>
        <h1 id="page-title">Error</h1>
        <div>
          <p id="page-description">
            <span>{error.message}</span>
          </p>
        </div>
      </div>
    )
  }

  return <div></div>
}

const CallbackPage = () => (
  <Auth0ProviderConfigured>
    <ReactCallbackPage />
  </Auth0ProviderConfigured>
)

export default CallbackPage
