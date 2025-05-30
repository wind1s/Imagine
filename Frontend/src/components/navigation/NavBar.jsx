import React from "react"
import NavBarBrand from "./NavBarBrand"
import NavBarTabs from "./NavBarTabs"
import NavBarButtons from "./NavBarButtons"

const NavBar = () => (
  <div>
    <nav>
      <NavBarBrand />
      <NavBarTabs />
      <NavBarButtons />
    </nav>
  </div>
)

export default NavBar
