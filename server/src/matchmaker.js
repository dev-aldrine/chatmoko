/**
 * Matchmaking Queue Engine
 * Handles FIFO random matching and priority interest/tag matching.
 */
export class Matchmaker {
  constructor() {
    // Map of socketId -> { socketId, tags: Set<string>, joinedAt: number }
    this.waitingQueue = new Map();
    // Map of socketId -> partnerSocketId
    this.activePairs = new Map();
    // Map of roomId -> [socketId1, socketId2]
    this.rooms = new Map();
  }

  /**
   * Add a user to the matchmaking pool.
   * Checks if an immediate match is available.
   * @param {string} socketId 
   * @param {string[]} [tags=[]]
   * @param {string} [username='Stranger']
   * @returns {{ matched: boolean, partnerId?: string, partnerUsername?: string, roomId?: string, commonTags?: string[] }}
   */
  enqueue(socketId, tags = [], username = 'Stranger') {
    // If already in queue or already paired, remove first
    this.dequeue(socketId);

    const cleanUsername = (username || 'Stranger').trim().slice(0, 20) || 'Stranger';
    const normalizedTags = (tags || [])
      .map(t => t.trim().toLowerCase().replace(/^#/, ''))
      .filter(t => t.length > 0);

    const userEntry = {
      socketId,
      username: cleanUsername,
      tags: new Set(normalizedTags),
      joinedAt: Date.now()
    };

    // Find best match in waiting queue
    let bestPartnerId = null;
    let maxOverlap = 0;
    let commonTags = [];

    // Step 1: If user has tags, check if there is an exact/best tag overlap first
    if (userEntry.tags.size > 0) {
      for (const [waitingId, candidate] of this.waitingQueue.entries()) {
        if (waitingId === socketId) continue;
        let overlapCount = 0;
        let matchedTagsList = [];

        for (const tag of userEntry.tags) {
          if (candidate.tags.has(tag)) {
            overlapCount++;
            matchedTagsList.push(tag);
          }
        }

        if (overlapCount > maxOverlap && overlapCount > 0) {
          maxOverlap = overlapCount;
          bestPartnerId = waitingId;
          commonTags = matchedTagsList;
        }
      }
    }

    // Step 2: If no tag match was found (or user had no tags), fallback to first available person in queue (FIFO)
    if (!bestPartnerId) {
      for (const [waitingId] of this.waitingQueue.entries()) {
        if (waitingId !== socketId) {
          bestPartnerId = waitingId;
          break;
        }
      }
    }

    if (bestPartnerId) {
      const partnerEntry = this.waitingQueue.get(bestPartnerId);
      const partnerUsername = partnerEntry ? partnerEntry.username : 'Stranger';

      // Pair users!
      this.waitingQueue.delete(bestPartnerId);

      const roomId = `room_${socketId}_${bestPartnerId}_${Date.now()}`;
      this.activePairs.set(socketId, bestPartnerId);
      this.activePairs.set(bestPartnerId, socketId);
      this.rooms.set(roomId, [socketId, bestPartnerId]);

      return {
        matched: true,
        partnerId: bestPartnerId,
        partnerUsername,
        userUsername: cleanUsername,
        roomId,
        commonTags
      };
    }

    // No partner currently available -> put into queue
    this.waitingQueue.set(socketId, userEntry);
    return {
      matched: false
    };
  }

  /**
   * Remove a user from waiting queue.
   * @param {string} socketId 
   */
  dequeue(socketId) {
    this.waitingQueue.delete(socketId);
  }

  /**
   * Unpair a user from their active conversation.
   * @param {string} socketId 
   * @returns {{ partnerId?: string, roomId?: string } | null}
   */
  leave(socketId) {
    this.dequeue(socketId);

    const partnerId = this.activePairs.get(socketId);
    if (!partnerId) return null;

    this.activePairs.delete(socketId);
    this.activePairs.delete(partnerId);

    // Clean up room
    let targetRoomId = null;
    for (const [roomId, users] of this.rooms.entries()) {
      if (users.includes(socketId)) {
        targetRoomId = roomId;
        this.rooms.delete(roomId);
        break;
      }
    }

    return {
      partnerId,
      roomId: targetRoomId
    };
  }

  /**
   * Get partner of a socket.
   * @param {string} socketId 
   * @returns {string | undefined}
   */
  getPartner(socketId) {
    return this.activePairs.get(socketId);
  }

  /**
   * Get active session object for socket
   * @param {string} socketId 
   * @returns {{ partnerId?: string } | null}
   */
  getSession(socketId) {
    const partnerId = this.activePairs.get(socketId);
    if (!partnerId) return null;
    return { partnerId };
  }

  /**
   * Return stats for monitoring.
   */
  getStats() {
    return {
      waitingCount: this.waitingQueue.size,
      activeConversationsCount: this.activePairs.size / 2
    };
  }
}
