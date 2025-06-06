import { useEffect, useState, useRef } from "react"
const apiServerUrl = import.meta.env.API_URL

// Improved LazyApiImage with intersection observer and loaded state tracking
const LazyApiImage = ({ children, id, onLoad, loadedImages, ...attr }) => {
  const [isInView, setIsInView] = useState(false)
  const [isLoaded, setIsLoaded] = useState(false)
  const imgRef = useRef(null)
  const hasBeenLoaded = loadedImages?.has(id)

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
        threshold: 0.1, // Trigger when 10% visible
        rootMargin: "50px", // Start loading 50px before entering view
      },
    )

    if (imgRef.current) {
      observer.observe(imgRef.current)
    }

    return () => observer.disconnect()
  }, [hasBeenLoaded])

  const handleLoad = () => {
    setIsLoaded(true)
    onLoad?.(id)
  }

  return (
    <div ref={imgRef} className="relative" {...attr}>
      {isInView || hasBeenLoaded ? (
        <img
          src={`${apiServerUrl}/media/${id}`}
          alt={`Image ${id}`}
          loading="lazy"
          onLoad={handleLoad}
          className={`transition-opacity duration-300 ${isLoaded || hasBeenLoaded ? "opacity-100" : "opacity-0"}`}
          width="100%"
          height="auto"
        />
      ) : (
        // Placeholder while not in view
        <div className="skeleton bg-base-300 w-full h-48 flex items-center justify-center">
          <span className="text-info">Loading...</span>
        </div>
      )}
      {children}
    </div>
  )
}

export default LazyApiImage
