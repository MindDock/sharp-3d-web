
import React, { useEffect, useRef, useState } from 'react';
import Webcam from 'react-webcam';
import { FilesetResolver, FaceLandmarker } from '@mediapipe/tasks-vision';

const EyeTracker = ({ onHeadMove }) => {
    const webcamRef = useRef(null);
    const [faceLandmarker, setFaceLandmarker] = useState(null);
    const lastVideoTime = useRef(-1);
    const requestRef = useRef(null);

    useEffect(() => {
        const initFaceLandmarker = async () => {
            const filesetResolver = await FilesetResolver.forVisionTasks(
                "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
            );
            const landmarker = await FaceLandmarker.createFromOptions(filesetResolver, {
                baseOptions: {
                    modelAssetPath: `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
                    delegate: "GPU"
                },
                outputFaceBlendshapes: true,
                runningMode: "VIDEO",
                numFaces: 1
            });
            setFaceLandmarker(landmarker);
        };
        initFaceLandmarker();
    }, []);

    const predictWebcam = () => {
        if (webcamRef.current && webcamRef.current.video && faceLandmarker) {
            const video = webcamRef.current.video;
            if (video.currentTime !== lastVideoTime.current) {
                if (video.videoWidth > 0 && video.videoHeight > 0) {
                    const startTimeMs = performance.now();
                    const results = faceLandmarker.detectForVideo(video, startTimeMs);
                    lastVideoTime.current = video.currentTime;

                    if (results.faceLandmarks && results.faceLandmarks.length > 0) {
                        const keypoints = results.faceLandmarks[0];
                        // Use nose tip (index 1) and other landmarks for position
                        const nose = keypoints[1];

                        // Calculate face bounding box for Z-axis (depth)
                        // Use distance between outer eye corners as face width indicator
                        const leftEye = keypoints[33];  // Left eye outer corner
                        const rightEye = keypoints[263]; // Right eye outer corner
                        const faceWidth = Math.abs(rightEye.x - leftEye.x);

                        // Normalize: larger face width = closer to camera
                        // Typical face width in frame: 0.15 (far) to 0.4 (close)
                        const normalizedZ = (faceWidth - 0.25) * 4; // Maps ~0.15-0.35 to ~-0.4 to 0.4

                        // X/Y positions (mirrored for natural feel)
                        const x = -(nose.x - 0.5) * 2; // -1 to 1, inverted for mirror effect
                        const y = (nose.y - 0.5) * 2; // -1 to 1
                        const z = Math.max(-1, Math.min(1, normalizedZ)); // Clamp to -1 to 1

                        onHeadMove({ x, y, z });
                    }
                }
            }
        }
        requestRef.current = requestAnimationFrame(predictWebcam);
    };

    useEffect(() => {
        if (faceLandmarker) {
            requestRef.current = requestAnimationFrame(predictWebcam);
        }
        return () => cancelAnimationFrame(requestRef.current);
    }, [faceLandmarker]);

    return (
        <div style={{ position: 'fixed', bottom: 20, right: 20, opacity: 0.5, zIndex: 100, borderRadius: '12px', overflow: 'hidden' }}>
            <Webcam
                ref={webcamRef}
                style={{ width: 160, height: 120, objectFit: 'cover' }}
                mirrored={true} // Mediapipe results expected implementation dependent but usually we mirror for user UX
            />
        </div>
    );
};

export default EyeTracker;
