import { useState, useEffect } from "react"

const themes = [
  "default",
  "light",
  "dark",
  "cupcake",
  "bumblebee",
  "emerald",
  "corporate",
  "synthwave",
  "retro",
  "cyberpunk",
  "valentine",
  "halloween",
  "garden",
  "forest",
  "aqua",
  "lofi",
  "pastel",
  "fantasy",
  "wireframe",
  "black",
  "luxury",
  "dracula",
  "cmyk",
  "autumn",
  "business",
  "acid",
  "lemonade",
  "night",
  "coffee",
  "winter",
  "dim",
  "nord",
  "sunset",
]

const dropdownWidth = Math.max(...themes.map((theme) => theme.length)) + 4

const ThemeChooser = () => {
  // Initialize chosenTheme from localStorage or use the first theme as default.
  const [chosenTheme, setChosenTheme] = useState(
    JSON.parse(localStorage.getItem("theme")) || themes[0],
  )

  useEffect(() => {
    localStorage.setItem("theme", JSON.stringify(chosenTheme))
  }, [chosenTheme])

  return (
    <div className="dropdown mb-10 m-2">
      <div tabIndex={0} role="button" className="btn btn-primary btn-md rounded-field">
        <p style={{ width: `${dropdownWidth}ch` }}>
          Theme: <br /> {chosenTheme.toUpperCase()}
        </p>
        <svg
          width="12px"
          height="12px"
          className="inline-block h-3 w-3 fill-current opacity-70"
          xmlns="https://www.w3.org/2000/svg"
          viewBox="0 0 2048 2048"
        >
          <path d="M1799 349l242 241-1017 1017L7 590l242-241 775 775 775-775z"></path>
        </svg>
      </div>
      <ul
        tabIndex={0}
        className="dropdown-content bg-base-300 ap-2 mt-2 z-4 p-2 w-52 h-72 shadow-2xl overflow-y-scroll"
      >
        {themes.map((theme) => (
          <li key={theme} data-theme={theme}>
            <div className="flex items-center gap-4 rounded-selector">
              <input
                type="radio"
                name="theme-dropdown"
                className="theme-controller btn btn-sm btn-ghost"
                aria-label={theme.toUpperCase()}
                value={theme}
                checked={chosenTheme === theme}
                onChange={() => setChosenTheme(theme)}
              />
              <div className="ml-auto flex items-center gap-2 p-2">
                {["bg-primary", "bg-secondary", "bg-accent", "bg-neutral"].map((bg) => (
                  <span key={bg} className={`${bg} h-4 w-2 rounded-box`}></span>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default ThemeChooser
