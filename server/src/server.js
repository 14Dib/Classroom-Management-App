const http = require("http");
const app = require("./app");
const { admin,db } = require("./config/firebaseConfig");
const { Server } = require('socket.io');
const PORT = process.env.PORT || 5000;

const server = http.createServer(app);


const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", 
    methods: ["GET", "POST"]
  }
});

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);
  socket.on('joinChat', async ({ myId, otherId }) => {
    const sortedIds = [myId, otherId].sort();
    const chatId = sortedIds.join('_');
    socket.join(chatId);
    console.log(`User ${myId} joined chat room ${chatId}`);
    const messagesRef = db.collection('chats').doc(chatId).collection('messages').orderBy('timestamp');
    const snapshot = await messagesRef.get();
    const messages = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    socket.emit('loadMessages', messages);
  });

  socket.on('sendMessage', async (data) => {
    const { message, sender, senderId, recipientId } = data;
    const sortedIds = [senderId, recipientId].sort();
    const chatId = sortedIds.join('_');

    const newMessage = {
      message,
      sender,
      senderId,
      timestamp: admin.firestore.FieldValue.serverTimestamp()
    };
    
    await db.collection('chats').doc(chatId).collection('messages').add(newMessage);

    io.to(chatId).emit('receiveMessage', newMessage);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`Socket.IO server listening on port ${PORT}`);
});