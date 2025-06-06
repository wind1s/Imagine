const Hyperlink = ({ path, children, className = "" }) => {
  const isExternal = /^[a-z][a-z\d+\-.]*:\/\//i.test(path)

  return (
    <a
      href={path}
      className={`link link-hover ${className}`}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
    >
      {children}
    </a>
  )
}

export default Hyperlink
