import { useEffect, useState, useRef } from "react"
import Auth0ProviderConfigured from "../Auth0ProviderConfigured"
import LazyApiImage from "../LazyApiImage"
import { useAuth0 } from "@auth0/auth0-react"
import imageApi from "../../services/ImageApi.service.js"

function ImageManager({ albumId }) {
  const [images, setImages] = useState([])
  const [selectedFiles, setSelectedFiles] = useState([])
  const [loadedImages, setLoadedImages] = useState(new Set())
  const [currentImage, setCurrentImage] = useState(null)
  const scrollPositionRef = useRef({ x: 0, y: 0 })
  const fileInputRef = useRef(null)
  const { getAccessTokenSilently } = useAuth0()

  // Only fetch image list (metadata), not the actual images
  const fetchImageList = async () => {
    const accessToken = await getAccessTokenSilently()
    const { data, error } = await imageApi.list(accessToken)

    if (data) {
      setImages((prevImages) => {
        const uniqueImages = data.filter((img) => !prevImages.some((prev) => prev.id === img.id))
        return [...prevImages, ...uniqueImages]
      })
    }

    if (error) {
      console.log("Failed to list images", JSON.stringify(error, null, 2))
    }
  }

  // Upload image
  const uploadImage = async () => {
    if (selectedFiles.length === 0) return

    const accessToken = await getAccessTokenSilently()
    const uploaded = await imageApi.upload(accessToken, selectedFiles)

    if (uploaded) {
      // TODO: Check error object and signal if an image had an upload error.
      setImages((prev) => [...prev, ...uploaded.map((item) => item.data)])
      setSelectedFiles([])
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  // Delete image
  const deleteImage = async (id) => {
    const accessToken = await getAccessTokenSilently()
    const { data, error } = await imageApi.delete(accessToken, id)
    console.log(data, error)

    if (data) {
      setImages((prev) => prev.filter((img) => img.id !== id))
      setLoadedImages((prev) => {
        const newSet = new Set(prev)
        newSet.delete(id)
        return newSet
      })
      // Close modal if we're deleting the currently viewed image
      if (currentImage && currentImage.id === id) {
        closeModal()
      }
    }

    if (error) {
      console.log("Failed to delete image", JSON.stringify(error, null, 2))
    }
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
    // Use requestAnimationFrame to ensure DOM has updated
    requestAnimationFrame(() => {
      window.scrollTo(scrollPositionRef.current.x, scrollPositionRef.current.y)
    })
  }

  const imageModalElementId = "image_modal"

  // Handle modal close
  const closeModal = () => {
    const dialog = document.getElementById(imageModalElementId)
    if (dialog && dialog.open) {
      dialog.close()
    }
    window.location.hash = ""
    restoreScrollPosition()
    setCurrentImage(null)
  }

  // Handle modal opening - find image and show modal
  const openModal = (id) => {
    const matchingImage = images.find((image) => image.id === id)
    if (matchingImage) {
      saveScrollPosition()
      setCurrentImage(matchingImage)
      window.location.hash = id
      const dialog = document.getElementById(imageModalElementId)
      if (dialog) {
        dialog.showModal()
      }
    }
  }

  const triggerModalOnHashChange = () => {
    const hash = window.location.hash
    const imageId = hash.startsWith("#") ? hash.substring(1) : hash
    if (imageId) {
      openModal(imageId)
    } else {
      closeModal()
    }
  }

  // Handle hash changes and initial load
  useEffect(() => {
    fetchImageList()
  }, [])

  // Handle hash changes after images are loaded
  useEffect(() => {
    if (images.length === 0) return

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
  }, [images])

  return (
    <div>
      <input
        type="file"
        accept="image/*"
        onChange={(e) => setSelectedFiles(e.target.files)}
        className="btn btn-md btn-success"
        multiple
        ref={fileInputRef}
      />
      <button onClick={uploadImage} className="btn btn-md btn-success">
        Upload
      </button>

      <h1>
        <strong>Uploaded Images</strong>
      </h1>
      {images.length === 0 ? (
        <p>No images uploaded.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {images.map((img, index) => (
            <div key={index} className="flex flex-col space-y-2">
              <div className="cursor-pointer aspect-square overflow-hidden rounded-lg bg-gray-100 object-cover hover:scale-105 transition-transform duration-200">
                <LazyApiImage
                  imageId={img.id}
                  setLoadedImages={setLoadedImages}
                  loadedImages={loadedImages}
                  onClick={() => openModal(img.id)}
                  className="w-full h-full "
                />
              </div>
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
          {currentImage && (
            <>
              <h3 className="font-bold text-lg">Image {currentImage.id}</h3>
              <LazyApiImage
                imageId={currentImage.id}
                setLoadedImages={setLoadedImages}
                loadedImages={loadedImages}
                className="w-full h-full"
              />
              <button
                onClick={() => deleteImage(currentImage.id)}
                className="btn btn-sm btn-error btn-outline w-full"
              >
                Delete
              </button>
            </>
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
