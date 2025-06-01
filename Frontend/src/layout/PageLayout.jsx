import PageFooter from "./PageFooter"
import NavBar from "../components/navigation/NavBar"
import Auth0ProviderWrapper from "../components/Auth0ProviderWrapper"

const PageLayout = ({ children }) => {
  return (
    <>
      <Auth0ProviderWrapper>
        <NavBar />
        <div>{children}</div>
      </Auth0ProviderWrapper>
      <PageFooter />
    </>
  )
}

export default PageLayout
