import { useEffect, useState, useRef } from "react"
import { useAuth0 } from "@auth0/auth0-react"
import PageLoader from "./PageLoader"
import imageApi from "../services/ImageApi.service"

const LazyApiImage = ({ imageId, threshold = 0.2, rootMargin = "30px", ...attr }) => {
  const [isInView, setIsInView] = useState(false)
  const [isLoaded, setIsLoaded] = useState(false)
  const [imageSrc, setImageSrc] = useState(null)
  const { getAccessTokenSilently } = useAuth0()
  const containerRef = useRef(null)
  const blobUrlRef = useRef(null)
  const imgElementRef = useRef(null)

  // Fetch image from API when needed
  const fetchImage = async () => {
    if (imageSrc) return // Already fetched
    try {
      const accessToken = await getAccessTokenSilently()
      const { data, error } = await imageApi.retrieveImage(accessToken, imageId)
      if (error) return

      if (data) {
        if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current)
        const url = URL.createObjectURL(data)
        blobUrlRef.current = url
        setImageSrc(url)
      }
    } catch (err) {
      console.error(`Error loading image ${imageId}:`, err)
    }
  }

  // Intersection Observer setup
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true)
          fetchImage()
          observer.disconnect()
        }
      },
      { threshold, rootMargin },
    )

    if (containerRef.current) observer.observe(containerRef.current)
    return () => observer.disconnect()
  }, [imageId, threshold, rootMargin]) // note: fetchImage is not in deps since it's redeclared every render

  // Cleanup blob URLs on unmount
  useEffect(() => {
    return () => {
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current)
        blobUrlRef.current = null
      }
    }
  }, [])

  // Detect if image was loaded from cache (instant load)
  useEffect(() => {
    if (imgElementRef.current && imgElementRef.current.complete) {
      setIsLoaded(true)
    }
  }, [imageSrc])

  return (
    <div ref={containerRef} className="relative">
      {isInView ? (
        imageSrc ? (
          <img
            ref={imgElementRef}
            src={imageSrc}
            alt={`Image ${imageId}`}
            onLoad={() => setIsLoaded(true)}
            loading="lazy"
            width="auto"
            height="auto"
            {...attr}
            className={`transition-opacity duration-300 ${
              isLoaded ? "opacity-100" : "opacity-0"
            } ${attr?.className || ""}`}
          />
        ) : (
          <PageLoader />
        )
      ) : null}
    </div>
  )
}

export default LazyApiImage
