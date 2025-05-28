import { useAuth0 } from "@auth0/auth0-react"
import React from "react"

const RenderIfAuthenticated = ({ component }) => {
  const { isAuthenticated } = useAuth0()

  return isAuthenticated && <component />
}

export default RenderIfAuthenticated
