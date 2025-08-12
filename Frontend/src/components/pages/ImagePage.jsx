import { useEffect, useState, useRef } from "react"
import Auth0ProviderConfigured from "../Auth0ProviderConfigured"
import LazyApiImage from "../LazyApiImage"
import { useAuth0 } from "@auth0/auth0-react"
import imageApi from "../../services/ImageApi.service.js"
import albumApi from "../../services/AlbumApi.service.js"
import { all } from "axios"
const allImagesName = import.meta.env.ALL_IMAGES_NAME

function ImageManager({ albumId }) {
  const [images, setImages] = useState([])
  const [selectedFiles, setSelectedFiles] = useState([])
  const [currentImage, setCurrentImage] = useState(null)
  const [albumMetadata, setAlbumMetadata] = useState(null)
  const [imageRename, setImageRename] = useState("")
  const scrollPositionRef = useRef({ x: 0, y: 0 })
  const fileInputRef = useRef(null)
  const { getAccessTokenSilently } = useAuth0()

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

  // Only fetch image list (metadata), not the actual images
  const fetchAlbumImages = async () => {
    const accessToken = await getAccessTokenSilently()

    let apiCallback = null
    if (albumId == allImagesName) {
      apiCallback = imageApi.list
    } else {
      apiCallback = albumApi.retrieveImages
    }

    const { data, error } = await apiCallback(accessToken, albumId)
    if (error) {
      console.log("Failed to retrieve album images", JSON.stringify(error, null, 2))
      return
    }

    setImages((prevImages) => {
      const uniqueImages = data.filter((img) => !prevImages.some((prev) => prev.id === img.id))
      return [...prevImages, ...uniqueImages]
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

    if (error) {
      console.log("Failed to delete image", JSON.stringify(error, null, 2))
      return
    }

    setImages((prev) => prev.filter((img) => img.id !== id))

    // Close modal if we're deleting the currently viewed image
    if (currentImage && currentImage.id === id) {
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

    setImages((prev) => prev.map((img) => (img.id === id ? { ...img, name: newName } : img)))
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
    fetchAlbumImages()
    fetchAlbumMetadata()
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
    <div className="p-4 space-y-4">
      <h1 className="font-bold text-xl">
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

      {images.length === 0 ? (
        <p className="font-bold text-xl">
          This album has no images. <br />
          Upload some by clicking above!
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {images.map((img, index) => (
            <div
              key={index}
              onClick={() => openModal(img.id)}
              className="cursor-pointer aspect-square overflow-hidden rounded-lg border-1 bg-gray-100 object-cover hover:scale-105 transition-transform duration-200 "
            >
              <LazyApiImage imageId={img.id} className="w-full h-full " />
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
            <div className="flex flex-col items-start text-left justify-between">
              <h3 className="font-bold text-xl">{currentImage?.name}</h3>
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
                  onClick={() => renameImage(currentImage.id, imageRename)}
                  className="btn btn-md btn-info text-info-content"
                  disabled={!imageRename}
                >
                  Rename
                </button>
              </div>

              {/* Delete button on its own row */}
              <button
                onClick={() => deleteImage(currentImage.id)}
                className="btn btn-md btn-error text-error-content mt-4"
              >
                Delete
              </button>

              {/* Image */}
              <LazyApiImage
                imageId={currentImage.id}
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
