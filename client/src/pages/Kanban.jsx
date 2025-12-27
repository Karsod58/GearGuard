import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd'
import { Clock, User, AlertTriangle, UserCheck, Timer } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { api } from '../utils/api'
import CompleteRequestModal from '../components/CompleteRequestModal'

const fetchKanban = () => api.get('/kanban')

const statusConfig = {
  NEW: { title: 'New', color: 'bg-blue-50 border-blue-200' },
  IN_PROGRESS: { title: 'In Progress', color: 'bg-amber-50 border-amber-200' },
  REPAIRED: { title: 'Repaired', color: 'bg-emerald-50 border-emerald-200' },
  SCRAP: { title: 'Scrap', color: 'bg-red-50 border-red-200' }
}

function RequestCard({ request, index, onAssignSelf, onComplete }) {
  const { user } = useAuth()
  const isOverdue = request.scheduledDate && new Date(request.scheduledDate) < new Date()
  const canAssign = request.status === 'NEW' && !request.assignedUserId
  const canComplete = request.status === 'IN_PROGRESS' && request.assignedUserId === user?.id
  
  // Generate avatar initials
  const getInitials = (name) => {
    return name ? name.split(' ').map(n => n[0]).join('').toUpperCase() : '?'
  }

  // Generate consistent color for user
  const getAvatarColor = (name) => {
    if (!name) return 'bg-slate-400'
    const colors = [
      'bg-blue-500', 'bg-emerald-500', 'bg-purple-500', 'bg-pink-500',
      'bg-indigo-500', 'bg-teal-500', 'bg-orange-500', 'bg-cyan-500'
    ]
    const hash = name.split('').reduce((a, b) => a + b.charCodeAt(0), 0)
    return colors[hash % colors.length]
  }
  
  return (
    <Draggable draggableId={request.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`relative bg-white/80 backdrop-blur-sm p-4 rounded-xl shadow-sm border mb-3 hover:shadow-md transition-all ${
            snapshot.isDragging ? 'shadow-lg rotate-2' : ''
          } ${
            isOverdue ? 'border-red-300 bg-red-50/80' : 'border-slate-200/50'
          }`}
        >
          {/* Overdue indicator strip */}
          {isOverdue && (
            <div className="absolute top-0 left-0 right-0 h-1 bg-red-500 rounded-t-xl"></div>
          )}

          <div className="flex items-start justify-between mb-3">
            <h4 className={`text-sm font-medium line-clamp-2 flex-1 ${
              isOverdue ? 'text-red-900' : 'text-slate-900'
            }`}>
              {request.subject}
            </h4>
            
            {/* User Avatar */}
            {request.assignedUser && (
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ml-2 flex-shrink-0 ${
                getAvatarColor(request.assignedUser.name)
              }`}>
                {getInitials(request.assignedUser.name)}
              </div>
            )}
            
            {isOverdue && !request.assignedUser && (
              <div className="flex items-center ml-2">
                <AlertTriangle className="h-4 w-4 text-red-500" />
                <span className="text-xs text-red-600 font-medium ml-1">OVERDUE</span>
              </div>
            )}
          </div>
          
          <p className="text-xs text-slate-500 mb-3 font-medium">
            {request.equipment.name} • {request.equipment.category}
          </p>
          
          <div className="flex items-center justify-between text-xs mb-3">
            <span className={`px-2 py-1 rounded-full font-medium ${
              request.type === 'PREVENTIVE' ? 'bg-blue-100 text-blue-700 border border-blue-200' : 'bg-orange-100 text-orange-700 border border-orange-200'
            }`}>
              {request.type}
            </span>
            
            {request.assignedUser && (
              <div className="flex items-center text-slate-600">
                <span className="truncate max-w-20 font-medium">{request.assignedUser.name}</span>
              </div>
            )}
          </div>
          
          {request.scheduledDate && (
            <div className={`flex items-center mb-3 text-xs font-medium ${
              isOverdue ? 'text-red-700 bg-red-100 px-2 py-1 rounded-md' : 'text-slate-500'
            }`}>
              <Clock className="h-3 w-3 mr-1" />
              {new Date(request.scheduledDate).toLocaleDateString()}
              {isOverdue && <span className="ml-2 font-bold">OVERDUE</span>}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 mt-3">
            {canAssign && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onAssignSelf(request.id)
                }}
                className="flex-1 bg-slate-700 hover:bg-slate-800 text-white text-xs py-2 px-3 rounded-lg font-medium transition-colors flex items-center justify-center"
              >
                <UserCheck className="h-3 w-3 mr-1" />
                Assign to Me
              </button>
            )}
            
            {canComplete && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onComplete(request)
                }}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs py-2 px-3 rounded-lg font-medium transition-colors flex items-center justify-center"
              >
                <Timer className="h-3 w-3 mr-1" />
                Complete
              </button>
            )}
          </div>

          {request.duration > 0 && (
            <div className="mt-2 text-xs text-slate-500 flex items-center">
              <Timer className="h-3 w-3 mr-1" />
              {request.duration}h spent
            </div>
          )}
        </div>
      )}
    </Draggable>
  )
}

function KanbanColumn({ status, requests, title, color, onAssignSelf, onComplete }) {
  return (
    <div className={`rounded-xl border-2 ${color} p-4 min-h-96`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-900">{title}</h3>
        <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded-full text-xs font-medium">
          {requests.length}
        </span>
      </div>
      
      <Droppable droppableId={status}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`min-h-80 ${
              snapshot.isDraggingOver ? 'bg-slate-50/50 rounded-lg' : ''
            }`}
          >
            {requests.map((request, index) => (
              <RequestCard 
                key={request.id} 
                request={request} 
                index={index}
                onAssignSelf={onAssignSelf}
                onComplete={onComplete}
              />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  )
}

export default function Kanban() {
  const [showCompleteModal, setShowCompleteModal] = useState(false)
  const [selectedRequest, setSelectedRequest] = useState(null)
  const queryClient = useQueryClient()
  
  const { data: kanbanData, isLoading } = useQuery({
    queryKey: ['kanban'],
    queryFn: fetchKanban
  })

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => api.patch(`/maintenance/${id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kanban'] })
      queryClient.invalidateQueries({ queryKey: ['equipment'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    }
  })

  const assignSelfMutation = useMutation({
    mutationFn: (id) => api.patch(`/maintenance/${id}/assign-self`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kanban'] })
      queryClient.invalidateQueries({ queryKey: ['equipment'] })
    }
  })

  const handleDragEnd = (result) => {
    if (!result.destination) return

    const { source, destination, draggableId } = result
    
    if (source.droppableId === destination.droppableId) return

    updateStatusMutation.mutate({
      id: draggableId,
      status: destination.droppableId
    })
  }

  const handleAssignSelf = (requestId) => {
    assignSelfMutation.mutate(requestId)
  }

  const handleComplete = (request) => {
    setSelectedRequest(request)
    setShowCompleteModal(true)
  }

  if (isLoading) {
    return (
      <div className="px-4 py-6 sm:px-0">
        <div className="animate-pulse">
          <div className="h-8 bg-slate-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-slate-100 rounded-xl p-4 h-96"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Kanban Board</h1>
        <p className="text-slate-600">
          Track maintenance requests through workflow stages
        </p>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {Object.entries(statusConfig).map(([status, config]) => (
            <KanbanColumn
              key={status}
              status={status}
              requests={kanbanData?.[status] || []}
              title={config.title}
              color={config.color}
              onAssignSelf={handleAssignSelf}
              onComplete={handleComplete}
            />
          ))}
        </div>
      </DragDropContext>

      {/* Complete Request Modal */}
      {showCompleteModal && selectedRequest && (
        <CompleteRequestModal
          request={selectedRequest}
          onClose={() => {
            setShowCompleteModal(false)
            setSelectedRequest(null)
          }}
        />
      )}
    </div>
  )
}