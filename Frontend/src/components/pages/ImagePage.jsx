import React, { useEffect, useState } from "react"
import PageLayout from "../../layout/PageLayout"

const apiServerUrl = import.meta.env.API_URL

function ImageManager() {
  const [images, setImages] = useState([])
  const [selectedFile, setSelectedFile] = useState(null)

  // Fetch images
  const fetchImages = async () => {
    try {
      const res = await fetch(`${apiServerUrl}/images/list`, {
        method: "GET",
      })

      if (res.ok) {
        const data = await res.json()
        setImages(data)
      } else {
        console.error("Failed to fetch images")
      }
    } catch (err) {
      console.error(err)
    }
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
      } else {
        console.error("Failed to delete image")
      }
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    fetchImages()
  }, [])

  return (
    <div>
      <h2>Upload Image</h2>
      <input type="file" accept="image/*" onChange={(e) => setSelectedFile(e.target.files[0])} />
      <button onClick={uploadImage}>Upload</button>

      <h2>Uploaded Images</h2>
      {images.length === 0 ? (
        <p>No images uploaded.</p>
      ) : (
        <ul>
          {images.map((img) => (
            <li key={img.id}>
              <img
                src={`${apiServerUrl}/media/${img.id}`}
                loading="lazy"
                alt={`Uploaded ${img.id}`}
                width="100"
              />
              <p>Size: {img.size} bytes</p>
              <button onClick={() => deleteImage(img.id)}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

const ImagePage = () => (
  <PageLayout>
    <ImageManager />
  </PageLayout>
)

export default ImagePage
