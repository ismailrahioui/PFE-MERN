import { useEffect, useRef } from 'react'
import { io } from 'socket.io-client'

const useSocket = (boardId, handlers) => {
  const socketRef = useRef(null)

  useEffect(() => {
    // Connect
    socketRef.current = io('http://localhost:5000')

    // Join board room
    socketRef.current.emit('join-board', boardId)

    // Register handlers
    Object.entries(handlers).forEach(([event, handler]) => {
      socketRef.current.on(event, handler)
    })

    // Cleanup
    return () => {
      socketRef.current.emit('leave-board', boardId)
      socketRef.current.disconnect()
    }
  }, [boardId])

  return socketRef.current
}

export default useSocket