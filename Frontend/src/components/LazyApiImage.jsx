import { useEffect, useState } from "react"
import LazyImage from "./LazyImage"
import { useAuth0 } from "@auth0/auth0-react"
import PageLoader from "./PageLoader"
import imageApi from "../services/ImageApi.service"

const LazyApiImage = ({ children, imageId, ...attr }) => {
  const [imageSrc, setImageSrc] = useState(null)
  const { getAccessTokenSilently } = useAuth0()

  useEffect(() => {
    const fetchImage = async () => {
      const accessToken = await getAccessTokenSilently()

      const { data, error } = await imageApi.retrieveImage(accessToken, imageId)
      // Create a local URL for the blob to use as src
      if (data) {
        const url = URL.createObjectURL(data)
        setImageSrc(url)
      }

      if (error) {
      }
    }

    if (imageId) {
      fetchImage()
    }

    // Cleanup the blob URL when component unmounts or imageId changes
    return () => {
      if (imageSrc) URL.revokeObjectURL(imageSrc)
    }
  }, [imageId])

  return imageSrc ? <LazyImage src={imageSrc} {...attr} /> : <PageLoader />
}

export default LazyApiImage
