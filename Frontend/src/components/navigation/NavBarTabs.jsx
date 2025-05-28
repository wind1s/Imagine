import React from "react"
import { useAuth0 } from "@auth0/auth0-react"
import Hyperlink from "../Hyperlink"

const NavBarTabs = () => {
  const { isAuthenticated } = useAuth0()

  return (
    <div>
      <Hyperlink path="/profile">Profile </Hyperlink>
      <Hyperlink path="/public">Public </Hyperlink>
      <Hyperlink path="/image">Image </Hyperlink>
      {isAuthenticated && (
        <>
          <Hyperlink path="/protected">Protected </Hyperlink>
          <Hyperlink path="/administrator">Administrator </Hyperlink>
        </>
      )}
    </div>
  )
}

export default NavBarTabs
