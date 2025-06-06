import { use, useEffect, useState, useRef } from "react"
import Auth0ProviderConfigured from "../Auth0ProviderConfigured"
import LazyApiImage from "../LazyApiImage"

const apiServerUrl = import.meta.env.API_URL

function ImageManager() {
  const [images, setImages] = useState([])
  const [selectedFile, setSelectedFile] = useState(null)
  const [loadedImages, setLoadedImages] = useState(new Set())
  const [currentImage, setCurrentImage] = useState(null)
  const scrollPositionRef = useRef({ x: 0, y: 0 })

  // Only fetch image list (metadata), not the actual images
  const fetchImageList = async () => {
    try {
      const res = await fetch(`${apiServerUrl}/images/list`, {
        method: "GET",
      })

      if (res.ok) {
        const newImages = await res.json()
        setImages((prevImages) => {
          const uniqueImages = newImages.filter(
            (img) => !prevImages.some((prev) => prev.id === img.id),
          )
          return [...prevImages, ...uniqueImages]
        })
      } else {
        console.error("Failed to fetch images")
      }
    } catch (err) {
      console.error(err)
    }
  }

  // Track which images have been loaded
  const handleImageLoad = (id) => {
    setLoadedImages((prev) => new Set([...prev, id]))
  }

  // Upload image
  const uploadImage = async () => {
    if (!selectedFile) return

    const formData = new FormData()
    formData.append("image", selectedFile)

    try {
      const res = await fetch(`${apiServerUrl}/images/`, {
        method: "POST",
        body: formData,
      })

      if (res.ok) {
        const newImage = await res.json()
        setImages((prev) => [...prev, newImage])
        setSelectedFile(null)
      } else {
        console.error("Failed to upload image")
      }
    } catch (err) {
      console.error(err)
    }
  }

  // Delete image
  const deleteImage = async (id) => {
    try {
      const res = await fetch(`${apiServerUrl}/images/${id}/`, {
        method: "DELETE",
      })

      if (res.ok) {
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
      } else {
        console.error("Failed to delete image")
      }
    } catch (err) {
      console.error(err)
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

  const setCurrentImageFromHash = (hash) => {
    const imageId = hash.startsWith("#") ? hash.substring(1) : hash
    if (imageId) {
      const matchingImage = images.find((image) => image.id === imageId)
      if (matchingImage) {
        saveScrollPosition()
        setCurrentImage(matchingImage)
        const dialog = document.getElementById(imageModalElementId)
        if (dialog) {
          dialog.showModal()
        }
      }
    } else {
      // No hash means close modal
      const dialog = document.getElementById(imageModalElementId)
      if (dialog && dialog.open) {
        dialog.close()
      }
      setCurrentImage(null)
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
      setCurrentImageFromHash(window.location.hash)
    }

    // Listen for hash changes
    const onHashChange = () => {
      setCurrentImageFromHash(window.location.hash)
    }

    window.addEventListener("hashchange", onHashChange)

    // Cleanup
    return () => window.removeEventListener("hashchange", onHashChange)
  }, [images])

  return (
    <div>
      <h2>
        <strong>Upload Image</strong>
      </h2>
      <input
        type="file"
        accept="image/*"
        onChange={(e) => setSelectedFile(e.target.files[0])}
        className="btn btn-md btn-success"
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
              <div className="aspect-square overflow-hidden rounded-lg bg-gray-100">
                <LazyApiImage
                  id={img.id}
                  onLoad={handleImageLoad}
                  loadedImages={loadedImages}
                  onClick={() => openModal(img.id)}
                  className="cursor-pointer w-full h-full object-cover hover:scale-105 transition-transform duration-200"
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
                id={currentImage.id}
                onLoad={handleImageLoad}
                loadedImages={loadedImages}
                className="w-full"
              />
              <div className="text-sm text-gray-600">
                <p>Size: {currentImage.size} bytes</p>
              </div>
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

const ImagePage = () => (
  <Auth0ProviderConfigured>
    <ImageManager />
  </Auth0ProviderConfigured>
)

export default ImagePage
