import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { Matchmaker } from './matchmaker.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistPath = path.resolve(__dirname, '../../client/dist');

const app = express();
const server = createServer(app);

// Allow CORS for local frontend development
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  },
  maxHttpBufferSize: 1e7 // 10MB payload size limit for image sharing
});

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Serve built React client from dist
app.use(express.static(clientDistPath));

const matchmaker = new Matchmaker();
let totalUsersOnline = 0;

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    online: totalUsersOnline,
    stats: matchmaker.getStats()
  });
});

io.on('connection', (socket) => {
  totalUsersOnline++;
  io.emit('stats_update', { online: totalUsersOnline, ...matchmaker.getStats() });

  // 1. Join Matchmaking Queue
  socket.on('find_match', ({ tags = [], username = 'Stranger' } = {}) => {
    // If user was previously in a pair, break it cleanly
    const prevSession = matchmaker.leave(socket.id);
    if (prevSession && prevSession.partnerId) {
      socket.to(prevSession.partnerId).emit('stranger_disconnected');
    }

    const result = matchmaker.enqueue(socket.id, tags, username);

    if (result.matched) {
      const { partnerId, partnerUsername, userUsername, roomId, commonTags } = result;

      // Join both to socket room
      socket.join(roomId);
      const partnerSocket = io.sockets.sockets.get(partnerId);
      if (partnerSocket) {
        partnerSocket.join(roomId);
      }

      // Notify both peers with their partner's username
      socket.emit('match_found', {
        roomId,
        isInitiator: true,
        partnerUsername,
        commonTags
      });

      if (partnerSocket) {
        partnerSocket.emit('match_found', {
          roomId,
          isInitiator: false,
          partnerUsername: userUsername,
          commonTags
        });
      }
    } else {
      socket.emit('searching');
    }
    io.emit('stats_update', { online: totalUsersOnline, ...matchmaker.getStats() });
  });

  // 2. Chat Messages Relay (Text & Base64 Images)
  socket.on('send_message', ({ text, image, type = 'text', senderUsername = 'Stranger' }) => {
    const session = matchmaker.getSession(socket.id);
    if (session && session.partnerId) {
      const payload = {
        id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        sender: 'stranger',
        senderUsername,
        type,
        text: text || '',
        image: image || null,
        timestamp: Date.now()
      };
      socket.to(session.partnerId).emit('receive_message', payload);
    }
  });

  // 3. Typing Indicator Relay
  socket.on('typing', () => {
    const session = matchmaker.getSession(socket.id);
    if (session && session.partnerId) {
      socket.to(session.partnerId).emit('stranger_typing');
    }
  });

  socket.on('stop_typing', () => {
    const session = matchmaker.getSession(socket.id);
    if (session && session.partnerId) {
      socket.to(session.partnerId).emit('stranger_stop_typing');
    }
  });

  // 4. WebRTC Signaling Relay (SDP Offer/Answer, ICE Candidates, Voice Invitations)
  socket.on('webrtc_signal', ({ signal, type }) => {
    const session = matchmaker.getSession(socket.id);
    if (session && session.partnerId) {
      socket.to(session.partnerId).emit('webrtc_signal', {
        signal,
        type,
        from: socket.id
      });
    }
  });

  // 5. Explicit Leave / Disconnect Match
  socket.on('leave_match', () => {
    const session = matchmaker.leave(socket.id);
    if (session && session.partnerId) {
      socket.to(session.partnerId).emit('stranger_disconnected');
    }
    socket.emit('chat_ended');
    io.emit('stats_update', { online: totalUsersOnline, ...matchmaker.getStats() });
  });

  // 6. Socket Disconnect
  socket.on('disconnect', () => {
    totalUsersOnline = Math.max(0, totalUsersOnline - 1);
    const session = matchmaker.leave(socket.id);
    if (session && session.partnerId) {
      socket.to(session.partnerId).emit('stranger_disconnected');
    }
    io.emit('stats_update', { online: totalUsersOnline, ...matchmaker.getStats() });
  });
});

// Fallback for SPA client routing (must be after all API and socket setup)
app.get('*', (req, res) => {
  res.sendFile(path.join(clientDistPath, 'index.html'));
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`⚡ ChatMoko Server running on http://localhost:${PORT}`);
});
