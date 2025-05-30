import React from "react"
import { useAuth0 } from "@auth0/auth0-react"
import LoginButton from "../buttons/LoginButton"
import LogoutButton from "../buttons/LogoutButton"
import SignupButton from "../buttons/SignupButton"

const NavBarButtons = () => {
  const { isAuthenticated } = useAuth0()

  return (
    <div>
      {!isAuthenticated ? (
        <>
          <SignupButton />
          <LoginButton />
        </>
      ) : (
        <LogoutButton />
      )}
    </div>
  )
}

export default NavBarButtons
