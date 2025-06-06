import { useEffect } from "react"
import Auth0ProviderWrapper from "../components/Auth0ProviderWrapper"
import { useAuth0 } from "@auth0/auth0-react"
import { auth0User } from "../store"

const PageLayoutContent = ({ children }) => {
  const { user } = useAuth0()

  useEffect(() => {
    auth0User.set(user)
  }, [user])

  return children
}

const PageLayout = ({ children }) => {
  return (
    <Auth0ProviderWrapper>
      <PageLayoutContent>{children}</PageLayoutContent>
    </Auth0ProviderWrapper>
  )
}
export default PageLayout
