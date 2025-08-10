import { useEffect, useState, useRef } from "react"

// Improved LazyApiImage with intersection observer and loaded state tracking
const LazyImage = ({ children, imageId, setLoadedImages, loadedImages, ...attr }) => {
  const [isInView, setIsInView] = useState(false)
  const [isLoaded, setIsLoaded] = useState(false)
  const imgRef = useRef(null)
  let hasBeenLoaded = loadedImages?.has(imageId)

  useEffect(() => {
    if (hasBeenLoaded) {
      setIsInView(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true)
          observer.disconnect() // Stop observing once in view
        }
      },
      {
        threshold: 0.2, // Trigger when 20% visible
        rootMargin: "30px", // Start loading 30px before entering view
      },
    )

    if (imgRef.current) {
      observer.observe(imgRef.current)
    }

    return () => observer.disconnect()
  }, [hasBeenLoaded])

  const handleLoad = () => {
    setIsLoaded(true)
    setLoadedImages((prev) => new Set([...prev, imageId]))
  }

  return (
    <div ref={imgRef} className="relative">
      {(isInView || hasBeenLoaded) && (
        <img
          alt={`Image ${imageId}`}
          loading="lazy"
          onLoad={handleLoad}
          width="auto"
          height="auto"
          {...attr}
          className={`transition-opacity duration-300 ${
            isLoaded || hasBeenLoaded ? "opacity-100" : "opacity-0"
          }${attr?.className || ""}`}
        >
          {children}
        </img>
      )}
    </div>
  )
}

export default LazyImage
