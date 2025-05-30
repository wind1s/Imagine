import React from "react"
import Hyperlink from "../Hyperlink"

const NavBarBrand = () => (
  <div>
    <Hyperlink path="/">
      <img
        src="https://cdn.auth0.com/blog/developer-hub/react-logo.svg"
        alt="Auth0 shield logo"
        width="56"
        height="56"
      />
    </Hyperlink>
  </div>
)

export default NavBarBrand
