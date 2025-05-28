
import React from 'react';

const Hyperlink = ({ path, children }) => {
  const isExternal = /^[a-z][a-z\d+\-.]*:\/\//i.test(path);

  return (
    <a
      href={path}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
    >
      {children}
    </a>
  );
};

export default Hyperlink;
