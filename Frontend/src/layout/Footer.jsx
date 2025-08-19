import Hyperlink from "../components/Hyperlink"

const Footer = () => {
  const techStack = [
    {
      name: "Astro",
      url: "https://astro.build/",
      favicon: "https://astro.build/favicon.svg",
    },
    { name: "React", url: "https://react.dev/", favicon: "https://react.dev/favicon.ico" },
    {
      name: "Tailwind CSS",
      url: "https://tailwindcss.com/",
      favicon: "https://tailwindcss.com/favicon.ico",
    },
    {
      name: "Auth0",
      url: "https://auth0.com/",
      favicon: "https://cdn.auth0.com/website/website/favicons/auth0-favicon.svg",
    },
    {
      name: "Django",
      url: "https://djangoproject.com/",
      favicon: "https://djangoproject.com/favicon.ico",
    },
    {
      name: "PostgreSQL",
      url: "https://postgresql.org/",
      favicon: "https://postgresql.org/favicon.ico",
    },
    {
      name: "Docker",
      url: "https://docker.com/",
      favicon: "https://docker.com/favicon.ico",
    },
    {
      name: "Nginx",
      url: "https://nginx.org/",
      favicon: "https://nginx.org/favicon.ico",
    },
  ]
  return (
    <footer className="text-sm p-2 shadow-md rounded">
      <div className="flex flex-col items-start justify-between gap-2">
        <p>&copy; 2025 William Minidis (wilmi895)</p>
        <p>
          <Hyperlink href="https://gitlab.liu.se/wilmi895/tddd27_2025_wilmi895">
            <strong>GitLab repo</strong>
          </Hyperlink>
        </p>
        <p className="flex flex-wrap gap-4">
          <strong>Tech stack:</strong>
          {techStack.map((tech, index) => (
            <span key={tech.name}>
              <Hyperlink href={tech.url} className="underline">
                {tech.name}
                <img
                  src={tech.favicon}
                  className="inline-block w-4 h-4"
                  alt={`${tech.name} logo`}
                  loading="lazy"
                  width="auto"
                  height="auto"
                />
              </Hyperlink>
            </span>
          ))}
        </p>
      </div>
    </footer>
  )
}

export default Footer
