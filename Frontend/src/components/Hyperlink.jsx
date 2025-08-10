const Hyperlink = ({ href, children, className = "" }) => {
  const isExternal = /^[a-z][a-z\d+\-.]*:\/\//i.test(href)

  return (
    <a
      href={href}
      className={`link link-hover ${className}`}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
    >
      {children}
    </a>
  )
}

export default Hyperlink
