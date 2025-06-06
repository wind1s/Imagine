import { useEffect } from "react"
import { Auth0Provider, useAuth0 } from "@auth0/auth0-react"
import { auth0User } from "../store"

const Auth0SharedStore = ({ children }) => {
  const { user } = useAuth0()

  useEffect(() => {
    auth0User.set(user)
  }, [user])

  return children
}

const Auth0ProviderConfigured = ({ children }) => {
  const domain = import.meta.env.AUTH0_DOMAIN
  const clientId = import.meta.env.AUTH0_CLIENT_ID
  const audience = import.meta.env.AUTH0_AUDIENCE
  const redirect_uri = import.meta.env.AUTH0_REDIRECT_URI

  const onRedirectCallback = (appState) => {
    window.location.href = appState?.returnTo || window.location.pathname
  }

  if (!(domain && clientId && redirect_uri && audience)) {
    return null
  }

  return (
    <Auth0Provider
      domain={domain}
      clientId={clientId}
      authorizationParams={{
        redirect_uri: redirect_uri,
        audience: audience,
        scope: "openid profile email offline_access",
      }}
      onRedirectCallback={onRedirectCallback}
      cacheLocation="localstorage"
      useRefreshTokens={true}
      useRefreshTokensFallback={true}
    >
      <Auth0SharedStore>{children}</Auth0SharedStore>
    </Auth0Provider>
  )
}

export default Auth0ProviderConfigured
