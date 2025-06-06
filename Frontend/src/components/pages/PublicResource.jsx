import CodeSnippet from "../CodeSnippet"
import Auth0ProviderConfigured from "../Auth0ProviderConfigured"
import { useEffect, useState } from "react"
import { getPublicResource } from "../../services/Message.service"

const PublicMessageContent = () => {
  const [message, setMessage] = useState("")

  useEffect(() => {
    let isMounted = true

    const getMessage = async () => {
      const { data, error } = await getPublicResource()

      if (!isMounted) {
        return null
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
  }, [])

  return (
    <div>
      <h1 id="page-title">Public Page</h1>
      <div>
        <p id="page-description">
          <span>
            This page retrieves a <strong>public message</strong> from an external API.
          </span>
          <span>
            <strong>Any visitor can access this page.</strong>
          </span>
        </p>
        <CodeSnippet title="Public Message" code={message} />
      </div>
    </div>
  )
}

const PublicResource = () => (
  <Auth0ProviderConfigured>
    <PublicMessageContent />
  </Auth0ProviderConfigured>
)

export default PublicResource
