import { useState, useEffect, useRef, useCallback } from 'react';

// STUN servers for standard NAT discovery in pure P2P WebRTC
const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun3.l.google.com:19302' },
    { urls: 'stun:stun4.l.google.com:19302' },
  ]
};

// Pure raw audio constraints (Disabling echoCancellation, noiseSuppression, autoGainControl)
const RAW_AUDIO_CONSTRAINTS = {
  audio: {
    echoCancellation: false,
    noiseSuppression: false,
    autoGainControl: false,
    channelCount: 1,
    sampleRate: 48000
  },
  video: false
};

/**
 * Custom Hook for P2P Voice WebRTC with Request & Accept/Decline flow, 20s cooldown, raw voice audio, and chat logs
 */
export function useWebRTC(socket, isMatched, onAddSystemMessage) {
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [peerSpeaking, setPeerSpeaking] = useState(false);
  const [voiceError, setVoiceError] = useState(null);

  // Call invitation & cooldown state
  const [isCalling, setIsCalling] = useState(false);
  const [incomingCall, setIncomingCall] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  const localStreamRef = useRef(null);
  const peerConnectionRef = useRef(null);
  const remoteAudioRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animFrameRef = useRef(null);
  const pendingIceCandidatesRef = useRef([]);
  const cooldownTimerRef = useRef(null);

  // Initialize Remote Audio Element
  useEffect(() => {
    if (!remoteAudioRef.current) {
      const audio = new Audio();
      audio.autoplay = true;
      remoteAudioRef.current = audio;
    }

    return () => {
      if (remoteAudioRef.current) {
        remoteAudioRef.current.pause();
        remoteAudioRef.current.srcObject = null;
      }
    };
  }, []);

  // Cooldown countdown timer
  useEffect(() => {
    if (cooldownSeconds > 0) {
      cooldownTimerRef.current = setTimeout(() => {
        setCooldownSeconds(prev => prev - 1);
      }, 1000);
    }
    return () => clearTimeout(cooldownTimerRef.current);
  }, [cooldownSeconds]);

  // Cleanup WebRTC connection and media
  const cleanupConnection = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(() => {});
    }

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
      localStreamRef.current = null;
    }

    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }

    if (remoteAudioRef.current) {
      remoteAudioRef.current.srcObject = null;
    }

    pendingIceCandidatesRef.current = [];
    setIsVoiceActive(false);
    setIsCalling(false);
    setIncomingCall(false);
    setIsMuted(false);
    setPeerSpeaking(false);
  }, []);

  // Voice level detection on remote audio stream
  const setupVoiceDetection = (stream) => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      analyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const checkAudioLevel = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const average = sum / dataArray.length;
        setPeerSpeaking(average > 10);
        animFrameRef.current = requestAnimationFrame(checkAudioLevel);
      };

      checkAudioLevel();
    } catch (e) {
      console.warn('Audio analyzer error:', e);
    }
  };

  // Helper to initialize pure P2P RTCPeerConnection with RAW uncompressed audio
  const createPeerConnection = async () => {
    const stream = await navigator.mediaDevices.getUserMedia(RAW_AUDIO_CONSTRAINTS);
    localStreamRef.current = stream;

    const pc = new RTCPeerConnection(ICE_SERVERS);
    peerConnectionRef.current = pc;

    // Add raw audio track to P2P peer connection
    stream.getTracks().forEach(track => pc.addTrack(track, stream));

    // Handle P2P ICE Candidates
    pc.onicecandidate = (event) => {
      if (event.candidate && socket) {
        socket.emit('webrtc_signal', { type: 'candidate', candidate: event.candidate });
      }
    };

    // Direct Remote Audio Stream playback
    pc.ontrack = (event) => {
      if (remoteAudioRef.current && event.streams[0]) {
        remoteAudioRef.current.srcObject = event.streams[0];
        remoteAudioRef.current.play().catch(() => {});
        setupVoiceDetection(event.streams[0]);
      }
    };

    return pc;
  };

  // Listen for WebRTC and Call signals from peer
  useEffect(() => {
    if (!socket || !isMatched) return;

    const handleSignal = async (signalData) => {
      try {
        if (signalData.type === 'voice_request') {
          // Partner requested voice chat
          setIncomingCall(true);
        } else if (signalData.type === 'voice_declined') {
          // Partner declined -> start 20s cooldown and show in chat logs
          setIsCalling(false);
          setCooldownSeconds(20);
          if (onAddSystemMessage) {
            onAddSystemMessage('Voice chat request was declined. (20s cooldown)');
          }
          cleanupConnection();
        } else if (signalData.type === 'voice_accepted') {
          // Partner accepted! The caller (who requested) initiates the offer
          setIsCalling(false);
          if (onAddSystemMessage) {
            onAddSystemMessage('🎙️ Stranger has accepted voice chat. Connecting P2P...');
          }
          const pc = await createPeerConnection();
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          socket.emit('webrtc_signal', {
            type: 'offer',
            offer: {
              type: offer.type,
              sdp: offer.sdp
            }
          });
          setIsVoiceActive(true);
        } else if (signalData.type === 'offer' && signalData.offer) {
          let pc = peerConnectionRef.current;
          if (!pc) {
            pc = await createPeerConnection();
          }

          // If pc is already in a state other than stable, handle renegotiation or reset
          if (pc.signalingState !== 'stable') {
            await Promise.all([
              pc.setLocalDescription({ type: 'rollback' }).catch(() => {}),
            ]);
          }

          const sdpInit = typeof signalData.offer.type === 'string'
            ? signalData.offer
            : { type: 'offer', sdp: signalData.offer.sdp || signalData.offer };

          await pc.setRemoteDescription(new RTCSessionDescription(sdpInit));
          
          while (pendingIceCandidatesRef.current.length > 0) {
            const cand = pendingIceCandidatesRef.current.shift();
            await pc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
          }

          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          socket.emit('webrtc_signal', {
            type: 'answer',
            answer: {
              type: answer.type,
              sdp: answer.sdp
            }
          });
          setIsVoiceActive(true);
        } else if (signalData.type === 'answer' && signalData.answer) {
          const pc = peerConnectionRef.current;
          // Only set remote answer if we actually sent an offer (have-local-offer)
          if (pc && pc.signalingState === 'have-local-offer') {
            const sdpInit = typeof signalData.answer.type === 'string'
              ? signalData.answer
              : { type: 'answer', sdp: signalData.answer.sdp || signalData.answer };

            await pc.setRemoteDescription(new RTCSessionDescription(sdpInit));
            
            while (pendingIceCandidatesRef.current.length > 0) {
              const cand = pendingIceCandidatesRef.current.shift();
              await pc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
            }
          }
        } else if (signalData.type === 'candidate' && signalData.candidate) {
          if (peerConnectionRef.current && peerConnectionRef.current.remoteDescription) {
            await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(signalData.candidate)).catch(() => {});
          } else {
            pendingIceCandidatesRef.current.push(signalData.candidate);
          }
        } else if (signalData.type === 'voice_ended') {
          if (onAddSystemMessage && isVoiceActive) {
            onAddSystemMessage('Voice chat ended.');
          }
          cleanupConnection();
        }
      } catch (err) {
        console.error('WebRTC signaling error:', err);
        setVoiceError('Could not establish direct P2P voice connection.');
        cleanupConnection();
      }
    };

    socket.on('webrtc_signal', handleSignal);

    return () => {
      socket.off('webrtc_signal', handleSignal);
    };
  }, [socket, isMatched, isVoiceActive, onAddSystemMessage, cleanupConnection]);

  // Clean up on match end / unmount
  useEffect(() => {
    if (!isMatched) {
      cleanupConnection();
      setCooldownSeconds(0);
    }
  }, [isMatched, cleanupConnection]);

  // Step 1: User requests voice chat (sends invitation to partner)
  const requestVoice = async () => {
    if (cooldownSeconds > 0) return;

    try {
      setVoiceError(null);
      // Test mic permission first with raw constraints
      const stream = await navigator.mediaDevices.getUserMedia(RAW_AUDIO_CONSTRAINTS);
      stream.getTracks().forEach(t => t.stop());

      setIsCalling(true);
      if (onAddSystemMessage) {
        onAddSystemMessage('Voice chat request sent to stranger...');
      }
      if (socket) {
        socket.emit('webrtc_signal', { type: 'voice_request' });
      }
    } catch (err) {
      console.error('Microphone permission error:', err);
      setVoiceError('Microphone access denied or not supported.');
    }
  };

  // Step 2: Receiver accepts voice invitation
  const acceptVoice = async () => {
    try {
      setVoiceError(null);
      setIncomingCall(false);
      // Initialize receiver peer connection eagerly with local audio track
      await createPeerConnection();
      if (onAddSystemMessage) {
        onAddSystemMessage('🎙️ You accepted the voice chat request.');
      }
      if (socket) {
        socket.emit('webrtc_signal', { type: 'voice_accepted' });
      }
    } catch (err) {
      console.error('Error accepting voice call:', err);
      setVoiceError('Microphone permission denied.');
      declineVoice();
    }
  };

  // Step 2b: Receiver declines voice invitation
  const declineVoice = () => {
    setIncomingCall(false);
    if (onAddSystemMessage) {
      onAddSystemMessage('You declined the voice chat request.');
    }
    if (socket) {
      socket.emit('webrtc_signal', { type: 'voice_declined' });
    }
  };

  // Step 3: End active voice call
  const endVoice = () => {
    if (onAddSystemMessage) {
      onAddSystemMessage('Voice chat ended.');
    }
    if (socket) {
      socket.emit('webrtc_signal', { type: 'voice_ended' });
    }
    cleanupConnection();
  };

  // Toggle Mute
  const toggleMute = () => {
    if (localStreamRef.current) {
      const audioTracks = localStreamRef.current.getAudioTracks();
      if (audioTracks.length > 0) {
        const newMutedState = !isMuted;
        audioTracks[0].enabled = !newMutedState;
        setIsMuted(newMutedState);
      }
    }
  };

  return {
    isVoiceActive,
    isMuted,
    peerSpeaking,
    voiceError,
    isCalling,
    incomingCall,
    cooldownSeconds,
    requestVoice,
    acceptVoice,
    declineVoice,
    toggleMute,
    stopVoice: endVoice
  };
}
