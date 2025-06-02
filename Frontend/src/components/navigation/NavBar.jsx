import NavBarBrand from "./NavBarBrand"
import NavBarTabs from "./NavBarTabs"
import NavBarButtons from "./NavBarButtons"
import ThemeChooser from "../ThemeChooser"

const NavBar = () => (
  <div>
    <nav>
      <NavBarBrand />
      <NavBarTabs />
      <NavBarButtons />
      <ThemeChooser />
    </nav>
  </div>
)

export default NavBar
