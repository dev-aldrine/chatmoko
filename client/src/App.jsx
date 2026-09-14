import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { Header, MarqueeBanner } from './components/Header';
import { Lobby } from './pages/Lobby';
import { ChatRoom } from './pages/ChatRoom';
import { useWebRTC } from './hooks/useWebRTC';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || (
  typeof window !== 'undefined'
    ? (window.location.port === '5173'
        ? `${window.location.protocol}//${window.location.hostname}:5000`
        : window.location.origin)
    : 'http://localhost:5000'
);

export function App() {
  const [socket, setSocket] = useState(null);
  const [inChat, setInChat] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [isMatched, setIsMatched] = useState(false);
  const [isInitiator, setIsInitiator] = useState(false);
  const [commonTags, setCommonTags] = useState([]);
  const [messages, setMessages] = useState([]);
  const [strangerTyping, setStrangerTyping] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [onlineCount, setOnlineCount] = useState(1);
  const [userTags, setUserTags] = useState([]);
  const [currentUsername, setCurrentUsername] = useState('You');
  const [partnerUsername, setPartnerUsername] = useState('Stranger');

  // Socket Connection Setup
  useEffect(() => {
    const newSocket = io(SERVER_URL, {
      transports: ['polling', 'websocket'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });

    newSocket.on('connect', () => {
      console.log('⚡ Connected to ChatMoko signaling server');
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
    });

    newSocket.on('stats_update', (data) => {
      if (data && data.online) {
        setOnlineCount(data.online);
      }
    });

    newSocket.on('searching', () => {
      setIsSearching(true);
      setIsMatched(false);
      setPartnerUsername('Stranger');
      setMessages([
        {
          id: 'sys_search',
          sender: 'system',
          text: 'Looking for someone to chat with...',
          timestamp: Date.now()
        }
      ]);
    });

    newSocket.on('match_found', ({ roomId, isInitiator: initiatorFlag, partnerUsername: pUsername, commonTags: matchedTags }) => {
      setIsSearching(false);
      setIsMatched(true);
      setIsInitiator(initiatorFlag);
      setCommonTags(matchedTags || []);
      const partnerName = pUsername || 'Stranger';
      setPartnerUsername(partnerName);

      setMessages([
        {
          id: `sys_conn_${Date.now()}`,
          sender: 'system',
          text: matchedTags && matchedTags.length > 0 
            ? `You're now talking to ${partnerName} who also likes: ${matchedTags.map(t => '#' + t).join(', ')}!` 
            : `You're now talking to ${partnerName}!`,
          timestamp: Date.now()
        }
      ]);
    });

    newSocket.on('receive_message', (msg) => {
      setMessages((prev) => [...prev, msg]);
      setStrangerTyping(false);
    });

    newSocket.on('stranger_typing', () => {
      setStrangerTyping(true);
    });

    newSocket.on('stranger_stop_typing', () => {
      setStrangerTyping(false);
    });

    newSocket.on('stranger_disconnected', () => {
      setIsMatched(false);
      setStrangerTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `sys_disc_${Date.now()}`,
          sender: 'system',
          text: 'Stranger has disconnected.',
          timestamp: Date.now()
        }
      ]);
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, []);

  // Helper to append system message to chat logs
  const addSystemMessage = (text) => {
    setMessages((prev) => [
      ...prev,
      {
        id: `sys_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
        sender: 'system',
        text,
        timestamp: Date.now()
      }
    ]);
  };

  // WebRTC Hook for P2P Voice
  const voiceHook = useWebRTC(socket, isMatched, addSystemMessage);

  // Start chat from Lobby
  const handleStartChat = (tags, customUsername) => {
    const chosenName = (customUsername || 'You').trim() || 'You';
    setUserTags(tags);
    setCurrentUsername(chosenName);
    setInChat(true);
    setIsSearching(true);
    setIsMatched(false);
    setMessages([]);
    if (socket) {
      socket.emit('find_match', { tags, username: chosenName });
    }
  };

  // Send Text Message
  const handleSendMessage = (text) => {
    if (!socket || !isMatched || !text.trim()) return;

    const newMsg = {
      id: `msg_you_${Date.now()}`,
      sender: 'you',
      senderUsername: currentUsername,
      type: 'text',
      text,
      timestamp: Date.now()
    };

    setMessages((prev) => [...prev, newMsg]);
    socket.emit('send_message', { text, type: 'text', senderUsername: currentUsername });
  };

  // Send Image Payload
  const handleSendImage = (imageDataUrl) => {
    if (!socket || !isMatched || !imageDataUrl) return;

    const newMsg = {
      id: `msg_img_${Date.now()}`,
      sender: 'you',
      senderUsername: currentUsername,
      type: 'image',
      image: imageDataUrl,
      timestamp: Date.now()
    };

    setMessages((prev) => [...prev, newMsg]);
    socket.emit('send_message', { image: imageDataUrl, type: 'image', senderUsername: currentUsername });
  };

  // Skip / Next Match
  const handleNextMatch = () => {
    setIsMatched(false);
    setIsSearching(true);
    setStrangerTyping(false);
    voiceHook.stopVoice();
    if (socket) {
      socket.emit('find_match', { tags: userTags, username: currentUsername });
    }
  };

  // Leave Chat and go back to Lobby
  const handleLeave = () => {
    if (socket) {
      socket.emit('leave_match');
    }
    voiceHook.stopVoice();
    setInChat(false);
    setIsMatched(false);
    setIsSearching(false);
  };

  return (
    <div className={`flex flex-col selection:bg-neo-accent selection:text-white ${
      inChat ? 'h-[100dvh] max-h-[100dvh] overflow-hidden' : 'min-h-screen'
    }`}>
      <Header onlineCount={onlineCount} inChat={inChat} onHomeClick={handleLeave} />
      {!inChat && <MarqueeBanner />}

      <main className={`flex-1 flex flex-col ${
        inChat ? 'min-h-0 overflow-hidden' : 'overflow-y-auto'
      }`}>
        {!inChat ? (
          <Lobby
            onStartChat={handleStartChat}
            isConnecting={!isConnected}
            onlineCount={onlineCount}
          />
        ) : (
          <ChatRoom
            currentUsername={currentUsername}
            partnerUsername={partnerUsername}
            messages={messages}
            isSearching={isSearching}
            isMatched={isMatched}
            commonTags={commonTags}
            strangerTyping={strangerTyping}
            onSendMessage={handleSendMessage}
            onSendImage={handleSendImage}
            onTyping={() => socket?.emit('typing')}
            onStopTyping={() => socket?.emit('stop_typing')}
            onNextMatch={handleNextMatch}
            onLeave={handleLeave}
            voiceHook={voiceHook}
          />
        )}
      </main>
    </div>
  );
}

export default App;
