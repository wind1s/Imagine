import { useEffect, useState, useRef, useCallback } from "react"
import Auth0ProviderConfigured from "../Auth0ProviderConfigured"
import LazyApiImage from "../LazyApiImage"
import { useAuth0 } from "@auth0/auth0-react"
import imageApi from "../../services/ImageApi.service.js"
import albumApi from "../../services/AlbumApi.service.js"
const allImagesName = import.meta.env.ALL_IMAGES_NAME

function ImageManager({ albumId }) {
  const [imageIds, setImageIds] = useState([])
  const [imagesMetadata, setImagesMetadata] = useState([])
  const [selectedFiles, setSelectedFiles] = useState([])
  const [currentImageMetadata, setCurrentImageMetadata] = useState(null)
  const [albumMetadata, setAlbumMetadata] = useState(null)
  const [imageRename, setImageRename] = useState("")
  const scrollPositionRef = useRef({ x: 0, y: 0 })
  const fileInputRef = useRef(null)
  const imagesMetadataRef = useRef([])
  const { getAccessTokenSilently } = useAuth0()

  // Keep the ref in sync with state
  useEffect(() => {
    imagesMetadataRef.current = imagesMetadata
  }, [imagesMetadata])

  const fetchAlbumMetadata = async () => {
    if (albumId == allImagesName) return

    const accessToken = await getAccessTokenSilently()
    const { data, error } = await albumApi.retrieve(accessToken, albumId)
    if (error) {
      console.log("Failed to retrieve album metadata", JSON.stringify(error, null, 2))
      return
    }

    setAlbumMetadata(data)
  }

  // Only fetch image IDs, not metadata
  const fetchAlbumImages = async () => {
    const accessToken = await getAccessTokenSilently()

    let apiCallback = null
    if (albumId == allImagesName) {
      apiCallback = imageApi.listOwned
    } else {
      apiCallback = albumApi.retrieveImages
    }

    const { data, error } = await apiCallback(accessToken, albumId)
    if (error) {
      console.log("Failed to retrieve album images", JSON.stringify(error, null, 2))
      return
    }

    // Only store the IDs, don't store metadata
    setImageIds((prevImages) => {
      const newIds = data.map((img) => img.id).filter((id) => !prevImages.includes(id))
      return [...prevImages, ...newIds]
    })
  }

  // Upload image
  const uploadImage = async () => {
    if (selectedFiles.length === 0) return

    const accessToken = await getAccessTokenSilently()
    const uploaded = await imageApi.upload(
      accessToken,
      selectedFiles,
      albumId == allImagesName ? null : albumId,
    )

    if (uploaded) {
      setImageIds((prev) => [...prev, ...uploaded.map((item) => item.data.id)])
      setSelectedFiles([])
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  // Delete image
  const deleteImage = async (imageId) => {
    const accessToken = await getAccessTokenSilently()
    const { data, error } = await imageApi.delete(accessToken, imageId)

    if (error) {
      console.log("Failed to delete image", JSON.stringify(error, null, 2))
      return
    }

    setImageIds((prev) => prev.filter((id) => id !== imageId))
    setImagesMetadata((prev) => prev.filter((img) => img.id !== imageId))

    // Close modal if we're deleting the currently viewed image
    if (currentImageMetadata && currentImageMetadata.id === imageId) {
      closeModal()
    }
  }

  const renameImage = async (id, newName) => {
    const accessToken = await getAccessTokenSilently()
    const { data, error } = await imageApi.partialUpdate(accessToken, id, { name: newName })

    if (error) {
      console.log("Failed to rename image", JSON.stringify(error, null, 2))
      return
    }

    setImagesMetadata((prev) =>
      prev.map((img) => (img.id === id ? { ...img, name: newName } : img)),
    )
  }

  // Fetch metadata only when needed (on-demand)
  const fetchImageMetadata = async (imageId) => {
    // Use the ref to get current metadata (avoids stale closure)
    const metadata = imagesMetadataRef.current.find((img) => img.id == imageId)
    if (metadata) return metadata

    const accessToken = await getAccessTokenSilently()
    const { data, error } = await imageApi.retrieve(accessToken, imageId)

    if (error) {
      console.log("Failed to fetch image metadata", JSON.stringify(error, null, 2))
      return null
    }

    // Add to cache with duplicate protection
    setImagesMetadata((prev) => [...prev, data])

    return data
  }

  // Save scroll position before opening modal
  const saveScrollPosition = () => {
    scrollPositionRef.current = {
      x: window.scrollX,
      y: window.scrollY,
    }
  }

  // Restore scroll position after closing modal
  const restoreScrollPosition = () => {
    requestAnimationFrame(() => {
      window.scrollTo(scrollPositionRef.current.x, scrollPositionRef.current.y)
    })
  }

  const imageModalElementId = "image_modal"

  // Handle modal close
  const closeModal = async () => {
    window.location.hash = ""
  }

  // Handle modal opening - find image and show modal
  const openModal = async (imageId) => {
    window.location.hash = `#${imageId}`
  }

  const triggerModalOnHashChange = useCallback(async () => {
    const hash = window.location.hash
    const imageId = hash.startsWith("#") ? hash.substring(1) : hash
    const dialog = document.getElementById(imageModalElementId)

    if (imageId) {
      const imageMetadata = await fetchImageMetadata(imageId)
      setCurrentImageMetadata(imageMetadata)
      saveScrollPosition()

      if (dialog && !dialog.open) {
        dialog.showModal()
      }
    } else {
      if (dialog && dialog.open) {
        dialog.close()
      }
      restoreScrollPosition()
      setCurrentImageMetadata(null)
    }
  }, [fetchImageMetadata])

  // Handle hash changes and initial load
  useEffect(() => {
    fetchAlbumImages()
    fetchAlbumMetadata()
  }, [])

  // Handle hash changes after images are loaded
  useEffect(() => {
    if (imageIds.length === 0) return

    // Set initial image from hash if present
    if (window.location.hash) {
      triggerModalOnHashChange()
    }

    // Listen for hash changes
    const onHashChange = () => {
      triggerModalOnHashChange()
    }

    window.addEventListener("hashchange", onHashChange)

    // Cleanup
    return () => window.removeEventListener("hashchange", onHashChange)
  }, [imageIds, triggerModalOnHashChange])

  return (
    <div className="p-4 space-y-4">
      <h1 className="font-bold text-xl badge badge-neutral badge-xl">
        <strong>
          {albumId == allImagesName ? "My Images" : `Album - ${albumMetadata?.name}`}{" "}
        </strong>
      </h1>

      <div className="flex flex-row items-center gap-2 ">
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setSelectedFiles(e.target.files)}
          className="btn btn-md btn-secondary"
          multiple
          ref={fileInputRef}
        />
        <button
          onClick={uploadImage}
          className="btn btn-md btn-success"
          disabled={selectedFiles.length === 0}
        >
          Upload
        </button>
      </div>

      {imageIds.length === 0 ? (
        <p className="font-bold text-xl">
          This album has no images. <br />
          Upload some by clicking above!
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {imageIds.map((id) => (
            <div
              key={id}
              onClick={() => openModal(id)}
              className="cursor-pointer aspect-square overflow-hidden rounded-lg border-1 bg-gray-100 object-cover hover:scale-105 transition-transform duration-200 "
            >
              <LazyApiImage imageId={id} className="w-full h-full " />
            </div>
          ))}
        </div>
      )}

      <dialog id={imageModalElementId} className="modal">
        <div className="modal-box w-11/12 h-11/12 max-w-5xl max-h-full relative">
          <form method="dialog">
            <button className="btn btn-md btn-circle absolute right-2 top-2" onClick={closeModal}>
              ✕
            </button>
          </form>

          {currentImageMetadata && (
            <div className="flex flex-col items-start text-left justify-between">
              <h3 className="font-bold text-xl">{currentImageMetadata?.name}</h3>

              <div className="flex flex-row items-center gap-2 mt-2">
                <input
                  type="text"
                  placeholder="New name"
                  value={imageRename}
                  onChange={(e) => setImageRename(e.target.value)}
                  className="input input-bordered"
                  required
                />
                <button
                  onClick={() => renameImage(currentImageMetadata.id, imageRename)}
                  className="btn btn-md btn-info text-info-content"
                  disabled={!imageRename}
                >
                  Rename
                </button>
              </div>

              <button
                onClick={() => deleteImage(currentImageMetadata.id)}
                className="btn btn-md btn-error text-error-content mt-4"
              >
                Delete
              </button>

              <LazyApiImage
                imageId={currentImageMetadata.id}
                className="max-w-full max-h-full object-contain mx-auto mt-4"
              />
            </div>
          )}
        </div>
      </dialog>
    </div>
  )
}

const ImagePage = ({ albumId }) => (
  <Auth0ProviderConfigured>
    <ImageManager albumId={albumId} />
  </Auth0ProviderConfigured>
)

export default ImagePage
