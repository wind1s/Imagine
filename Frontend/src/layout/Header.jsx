import { useEffect, useState } from "react"
import { useStore } from "@nanostores/react"
import { auth0User } from "../store"
import Hyperlink from "../components/Hyperlink"

const Header = () => {
  const user = useStore(auth0User)
  const [hasMounted, setHasMounted] = useState(false)

  useEffect(() => {
    setHasMounted(true)
  }, [])

  const avatar =
    hasMounted && user?.picture ? (
      <img src={user.picture} alt="User avatar" />
    ) : (
      <svg
        xmlns="https://www.w3.org/2000/svg"
        width="64"
        height="64"
        viewBox="0 0 64 64"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="32" cy="20" r="10" />
        <path d="M16 52c0-8.8 7.2-16 16-16s16 7.2 16 16" />
      </svg>
    )

  return (
    <header className="p-2 shadow-md rounded">
      <nav className="flex gap-2 justify-between items-center">
        <div className="tooltip tooltip-bottom" data-tip="Homepage">
          <Hyperlink path="/" className="avatar">
            <div className="w-16 ring-accent ring-offset-base-100 ring-3 ring-offset-2 rounded-full">
              <img src="https://cdn.auth0.com/blog/developer-hub/react-logo.svg" alt="Home logo" />
            </div>
          </Hyperlink>
        </div>
        <div className="flex gap-2">
          <Hyperlink path="/image" className="btn btn-primary">
            Images
          </Hyperlink>
          <Hyperlink path="/public" className="btn btn-primary">
            Public
          </Hyperlink>
          <Hyperlink path="/protected" className="btn btn-primary">
            Protected
          </Hyperlink>
          <Hyperlink path="/administrator" className="btn btn-primary">
            Administrator
          </Hyperlink>
        </div>
        <div className="tooltip tooltip-bottom" data-tip="View profile">
          <Hyperlink path="/profile" className="avatar">
            <div className="w-16 ring-accent ring-offset-base-100 ring-3 ring-offset-2 rounded-full">
              {avatar}
            </div>
          </Hyperlink>
        </div>
      </nav>
    </header>
  )
}

export default Header
