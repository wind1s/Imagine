import { Auth0Provider } from "@auth0/auth0-react"

const Auth0ProviderWrapper = ({ children }) => {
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
      {children}
    </Auth0Provider>
  )
}

export default Auth0ProviderWrapper
