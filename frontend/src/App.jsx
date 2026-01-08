import { useState, useCallback, useEffect } from 'react'
import './App.css'
import EyeTracker from './components/EyeTracker'

function App() {
  const [models, setModels] = useState([])
  const [selectedModel, setSelectedModel] = useState(null)
  const [file, setFile] = useState(null)
  const [processing, setProcessing] = useState(false)

  // Fetch available models on mount and after upload
  const fetchModels = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/models')
      const data = await response.json()
      setModels(data.models || [])
      // Auto-select first model if none selected and models exist
      if (!selectedModel && data.models && data.models.length > 0) {
        setSelectedModel(data.models[0])
      }
    } catch (error) {
      console.error('Failed to fetch models', error)
    }
  }

  useEffect(() => {
    fetchModels()
  }, [])

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
    }
  }

  const handleUpload = async () => {
    if (!file) return
    setProcessing(true)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch('http://localhost:8000/api/upload', {
        method: 'POST',
        body: formData,
      })
      const data = await response.json()
      if (data.status === 'completed') {
        // Refresh models list and select the new one
        await fetchModels()
        setSelectedModel({
          id: data.model_url.split('/')[2],
          name: data.model_url.split('/').pop(),
          url: data.model_url
        })
        setFile(null)
      } else {
        alert("生成失败: " + (data.error || "未知错误"))
      }
    } catch (error) {
      console.error("上传失败", error)
      alert("上传失败")
    } finally {
      setProcessing(false)
    }
  }

  const handleHeadMove = useCallback((pos) => {
    const iframe = document.getElementById('splat-viewer')
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage({ type: 'updateCamera', x: pos.x, y: pos.y, z: pos.z }, '*')
    }
  }, [])

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen()
    } else {
      document.exitFullscreen()
    }
  }

  const modelUrl = selectedModel ? `http://localhost:8000${selectedModel.url}` : null

  return (
    <div className="app-container">
      {/* Background: 3D Viewer or Placeholder */}
      <div className="viewer-container">
        {modelUrl ? (
          <iframe
            src={`/splat/index.html?url=${encodeURIComponent(modelUrl)}`}
            className="splat-iframe"
            title="3D Viewer"
            id="splat-viewer"
          />
        ) : (
          <div className="placeholder">
            <div className="atmosphere-glow"></div>
            <h1 className="floating title-large">Sharp 3D</h1>
            <p className="subtitle">上传图片生成微3D效果</p>
          </div>
        )}
      </div>

      {/* Top Right: Model Selector */}
      {models.length > 0 && (
        <div className="model-selector">
          <select
            value={selectedModel?.id || ''}
            onChange={(e) => {
              const model = models.find(m => m.id === e.target.value)
              setSelectedModel(model)
            }}
            className="btn-glass select-glass"
          >
            {models.map((model) => (
              <option key={model.id} value={model.id}>
                {model.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Eye Tracker (when viewing model) */}
      {modelUrl && <EyeTracker onHeadMove={handleHeadMove} />}

      {/* Bottom: Floating Upload Bar */}
      <div className="upload-bar">
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          style={{ display: 'none' }}
          id="file-upload"
        />
        <label htmlFor="file-upload" className="btn-glass">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
            <circle cx="8.5" cy="8.5" r="1.5"></circle>
            <polyline points="21 15 16 10 5 21"></polyline>
          </svg>
          {file ? file.name : "选择图片"}
        </label>

        <button
          className="btn-glass btn-primary"
          onClick={handleUpload}
          disabled={processing || !file}
        >
          {processing ? (
            <>
              <span className="spinner-small"></span>
              生成中...
            </>
          ) : (
            <>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
              </svg>
              生成 3D
            </>
          )}
        </button>
      </div>

      {/* Bottom Left: Fullscreen Button */}
      <button className="btn-glass fullscreen-btn" onClick={toggleFullscreen} title="全屏">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"></path>
        </svg>
      </button>
    </div>
  )
}

export default App
