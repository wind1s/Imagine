//import React from "react"
import { useAuth0 } from "@auth0/auth0-react"
import PageLayout from "../../layout/PageLayout"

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
  <PageLayout>
    <ReactCallbackPage />
  </PageLayout>
)

export default CallbackPage
