import { useEffect } from "react"

const ThemeProvider = () => {
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") || "dark"
    document.documentElement.setAttribute("data-theme", savedTheme)
  }, [])

  return null // nothing to render, only sets the theme
}

export default ThemeProvider
