import CodeSnippet from "../CodeSnippet"
import Auth0ProviderConfigured from "../Auth0ProviderConfigured"
import { useEffect, useState } from "react"
import { getAdminResource } from "../../services/Message.service"
import { useAuth0 } from "@auth0/auth0-react"

const AdminMessageContent = () => {
  const [message, setMessage] = useState("")
  const { getAccessTokenSilently } = useAuth0()

  useEffect(() => {
    let isMounted = true

    const getMessage = async () => {
      const accessToken = await getAccessTokenSilently()
      const { data, error } = await getAdminResource(accessToken)

      if (!isMounted) {
        return
      }

      if (data) {
        setMessage(JSON.stringify(data, null, 2))
      }

      if (error) {
        setMessage(JSON.stringify(error, null, 2))
      }
    }

    getMessage()

    return () => {
      isMounted = false
    }
  }, [getAccessTokenSilently])

  return (
    <div>
      <h1 id="page-title">Admin Page</h1>
      <div>
        <p id="page-description">
          <span>
            This page retrieves an <strong>admin message</strong> from an external API.
          </span>
          <span>
            <strong>
              Only authenticated users with the <code>read:admin-messages</code> permission should
              access this page.
            </strong>
          </span>
        </p>
        <CodeSnippet title="Admin Message" code={message} />
      </div>
    </div>
  )
}

const AdminResource = () => (
  <Auth0ProviderConfigured>
    <AdminMessageContent />
  </Auth0ProviderConfigured>
)

export default AdminResource
