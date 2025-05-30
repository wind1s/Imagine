import React from "react"

const CodeSnippet = ({ title, code }) => {
  return (
    <div>
      <span>{title}</span>
      <div>
        <div>
          <pre>{code}</pre>
        </div>
      </div>
    </div>
  )
}

export default CodeSnippet
