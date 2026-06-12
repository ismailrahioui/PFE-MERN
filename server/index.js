const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const dotenv=require('dotenv')
const http=require('http')
const {Server, Socket}=require('socket.io')

dotenv.config();

const app = express()
const server = http.createServer(app)
const io= new Server (server,{
    cors:{origin:'http:/localhost:5173',methods:['GET','POST']}
})

app.use(cors())
app.use(express.json())

app.get('/',(res,req)=>{
    res.json({'message':"The To-do List Api is running !"})
})

io.on('connection', (socket) => {
  console.log('🔌 User connected:', socket.id);

  // Join board room
  socket.on('join-board', (boardId) => {
    socket.join(boardId)
    console.log(`👤 User joined board: ${boardId}`)
  })

  // Leave board room
  socket.on('leave-board', (boardId) => {
    socket.leave(boardId)
  })

  // Card moved — broadcast l kol users f had board
  socket.on('card-moved', (data) => {
    socket.to(data.boardId).emit('card-moved', data)
  })

  // Card created
  socket.on('card-created', (data) => {
    socket.to(data.boardId).emit('card-created', data)
  })

  // Card completed
  socket.on('card-completed', (data) => {
    socket.to(data.boardId).emit('card-completed', data)
  })

  // Card deleted
  socket.on('card-deleted', (data) => {
    socket.to(data.boardId).emit('card-deleted', data)
  })

  // List created
  socket.on('list-created', (data) => {
    socket.to(data.boardId).emit('list-created', data)
  })

  // List deleted
  socket.on('list-deleted', (data) => {
    socket.to(data.boardId).emit('list-deleted', data)
  })

  socket.on('disconnect', () => {
    console.log('❌ User disconnected:', socket.id)
  })
})

const authRoutes = require('./routes/authRoutes');
const boardRoutes = require('./routes/boardRoutes');
const listRoutes = require('./routes/listRoutes');
const cardRoutes = require('./routes/cardRoutes');
const statsRoutes = require('./routes/statsRoutes')

app.use('/api/stats', statsRoutes)
app.use('/api/auth', authRoutes);
app.use('/api/boards', boardRoutes);
app.use('/api/lists', listRoutes);
app.use('/api/cards', cardRoutes);

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    server.listen(process.env.PORT || 5000, () => {
      console.log(`Server running on port ${process.env.PORT || 5000}`);
    });
  })
  .catch(err => console.error('❌ MongoDB error:', err));