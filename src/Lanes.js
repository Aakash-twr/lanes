import React, { useState, useRef, useCallback } from 'react'
import { Canvas, useThree, extend } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import * as THREE from 'three'

// Extend Three.js objects for JSX usage
extend({ Line_: THREE.Line })

function InteractiveMap({ onLaneComplete }) {
  const { camera, gl, raycaster, mouse, scene } = useThree()
  const [currentLane, setCurrentLane] = useState([])
  const [isDrawing, setIsDrawing] = useState(false)
  const mapRef = useRef()

  // Handle mouse clicks on the map
  const handleMapClick = useCallback((event) => {
    event.stopPropagation()
    
    // Get intersection point with the map plane
    raycaster.setFromCamera(mouse, camera)
    const intersects = raycaster.intersectObjects([mapRef.current])
    
    if (intersects.length > 0) {
      const point = intersects[0].point
      const newPoint = [point.x, point.y, point.z + 0.01] // Slightly above map
      
      if (!isDrawing) {
        // Start new lane
        setCurrentLane([newPoint])
        setIsDrawing(true)
      } else {
        // Add point to current lane
        setCurrentLane(prev => [...prev, newPoint])
      }
    }
  }, [camera, mouse, raycaster, isDrawing])

  // Finish current lane
  const finishLane = useCallback(() => {
    if (currentLane.length > 1) {
      onLaneComplete(currentLane)
    }
    setCurrentLane([])
    setIsDrawing(false)
  }, [currentLane, onLaneComplete])

  // Cancel current lane
  const cancelLane = useCallback(() => {
    setCurrentLane([])
    setIsDrawing(false)
  }, [])

  return (
    <group>
      {/* Map plane - this is where clicks are detected */}
      <mesh 
        ref={mapRef}
        onClick={handleMapClick}
        position={[0, 0, 0]}
      >
        <planeGeometry args={[10, 10]} />
        <meshBasicMaterial 
          color="#4a5568" 
          transparent 
          opacity={0.8}
        />
      </mesh>
      
      {/* Current lane being drawn */}
      {currentLane.length > 1 && (
        <Line
          points={currentLane}
          color="yellow"
          lineWidth={3}
          dashed={true}
          dashSize={0.1}
          gapSize={0.05}
        />
      )}
      
      {/* Visual indicators for clicked points */}
      {currentLane.map((point, index) => (
        <mesh key={index} position={point}>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshBasicMaterial color="red" />
        </mesh>
      ))}
      
      {/* Instructions overlay */}
      {isDrawing && (
        <group>
          <mesh position={[0, 4, 1]}>
            <planeGeometry args={[6, 1]} />
            <meshBasicMaterial color="black" transparent opacity={0.7} />
          </mesh>
        </group>
      )}
    </group>
  )
}

function CompletedLanes({ lanes, onDeleteLane }) {
  return (
    <group>
      {lanes.map((lane, index) => (
        <group key={index}>
          <Line
            points={lane.points}
            color={lane.color || "lime"}
            lineWidth={2}
          />
          {/* Lane markers */}
          {lane.points.map((point, pointIndex) => (
            <mesh 
              key={pointIndex} 
              position={point}
              onClick={(e) => {
                e.stopPropagation()
                onDeleteLane(index)
              }}
            >
              <sphereGeometry args={[0.03, 6, 6]} />
              <meshBasicMaterial color="white" />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

const LaneDrawingApp = () => {
  const [lanes, setLanes] = useState([])
  const [mode, setMode] = useState('draw') // 'draw' or 'view'

  const handleLaneComplete = useCallback((lanePoints) => {
    const newLane = {
      id: Date.now(),
      points: lanePoints,
      color: `hsl(${Math.random() * 360}, 70%, 50%)`,
      createdAt: new Date()
    }
    setLanes(prev => [...prev, newLane])
  }, [])

  const handleDeleteLane = useCallback((index) => {
    setLanes(prev => prev.filter((_, i) => i !== index))
  }, [])

  const handleKeyPress = useCallback((event) => {
    if (event.key === 'Enter') {
      // Finish current lane
      const mapComponent = document.querySelector('canvas')
      if (mapComponent) {
        mapComponent.dispatchEvent(new CustomEvent('finishLane'))
      }
    } else if (event.key === 'Escape') {
      // Cancel current lane
      const mapComponent = document.querySelector('canvas')
      if (mapComponent) {
        mapComponent.dispatchEvent(new CustomEvent('cancelLane'))
      }
    }
  }, [])

  React.useEffect(() => {
    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [handleKeyPress])

  return (
    <div className="w-full h-screen bg-gray-900 relative">
      {/* Controls */}
      <div className="absolute top-4 left-4 z-10 bg-black bg-opacity-75 text-white p-4 rounded-lg">
        <div className="space-y-2">
          <h3 className="font-bold text-lg">Lane Drawing Tool</h3>
          <div className="space-y-1 text-sm">
            <p>🖱️ Click to add points to lane</p>
            <p>⏎ Press Enter to finish lane</p>
            <p>⎋ Press Escape to cancel</p>
            <p>🗑️ Click lane points to delete</p>
          </div>
          <div className="flex gap-2 mt-3">
            <button
              onClick={() => setMode('draw')}
              className={`px-3 py-1 rounded text-xs ${
                mode === 'draw' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-600 text-gray-300'
              }`}
            >
              Draw Mode
            </button>
            <button
              onClick={() => setMode('view')}
              className={`px-3 py-1 rounded text-xs ${
                mode === 'view' 
                  ? 'bg-green-600 text-white' 
                  : 'bg-gray-600 text-gray-300'
              }`}
            >
              View Mode
            </button>
          </div>
          <div className="text-xs text-gray-300 mt-2">
            Lanes: {lanes.length}
          </div>
        </div>
      </div>

      {/* Export button */}
      <div className="absolute top-4 right-4 z-10">
        <button
          onClick={() => {
            const dataStr = JSON.stringify(lanes, null, 2)
            const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr)
            const exportFileDefaultName = 'lanes.json'
            const linkElement = document.createElement('a')
            linkElement.setAttribute('href', dataUri)
            linkElement.setAttribute('download', exportFileDefaultName)
            linkElement.click()
          }}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm"
        >
          Export Lanes
        </button>
      </div>

      {/* 3D Canvas */}
      <Canvas
        camera={{ position: [0, 0, 8], fov: 50 }}
        onCreated={({ gl }) => {
          gl.setClearColor('#1a202c')
        }}
      >
        <ambientLight intensity={0.6} />
        <pointLight position={[10, 10, 10]} />
        
        {mode === 'draw' && (
          <InteractiveMap onLaneComplete={handleLaneComplete} />
        )}
        
        {mode === 'view' && (
          <group>
            {/* Static map for viewing */}
            <mesh position={[0, 0, 0]}>
              <planeGeometry args={[10, 10]} />
              <meshBasicMaterial 
                color="#4a5568" 
                transparent 
                opacity={0.8}
              />
            </mesh>
          </group>
        )}
        
        <CompletedLanes 
          lanes={lanes} 
          onDeleteLane={handleDeleteLane}
        />
      </Canvas>

      {/* Lane list */}
      {lanes.length > 0 && (
        <div className="absolute bottom-4 left-4 z-10 bg-black bg-opacity-75 text-white p-4 rounded-lg max-w-xs">
          <h4 className="font-bold mb-2">Drawn Lanes</h4>
          <div className="space-y-1 text-xs max-h-32 overflow-y-auto">
            {lanes.map((lane, index) => (
              <div key={lane.id} className="flex justify-between items-center">
                <span>Lane {index + 1} ({lane.points.length} points)</span>
                <button
                  onClick={() => handleDeleteLane(index)}
                  className="text-red-400 hover:text-red-300 ml-2"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default LaneDrawingApp