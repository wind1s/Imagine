import Hyperlink from "../components/Hyperlink"

const resourceList = [
  {
    path: "https://auth0.com/why-auth0/",
    label: "Why Auth0",
  },
  {
    path: "https://auth0.com/docs/get-started",
    label: "How It Works",
  },
  {
    path: "https://auth0.com/blog/developers/",
    label: "Developer Blog",
  },
]

const Footer = () => {
  return (
    <footer className="p-2 shadow-md rounded">
      <div>
        <div>
          <div>
            <p>
              <span>Imagine photoalbum</span>
            </p>
          </div>
          <div>
            {resourceList.map((resource, index) => (
              <div key={index}>
                <Hyperlink href={resource.path}>{resource.label}</Hyperlink>
              </div>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
