import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { X, Wrench, Plus, Clock, User, AlertTriangle, CheckCircle, Timer } from 'lucide-react'
import { api } from '../utils/api'
import CreateMaintenanceModal from './CreateMaintenanceModal'
import ScrapConfirmationModal from './ScrapConfirmationModal'

const fetchEquipmentMaintenance = (equipmentId) => api.get(`/equipment/${equipmentId}/maintenance`)

const statusConfig = {
  NEW: { color: 'bg-blue-100 text-blue-800 border-blue-200', icon: Clock },
  IN_PROGRESS: { color: 'bg-amber-100 text-amber-800 border-amber-200', icon: Timer },
  REPAIRED: { color: 'bg-emerald-100 text-emerald-800 border-emerald-200', icon: CheckCircle },
  SCRAP: { color: 'bg-red-100 text-red-800 border-red-200', icon: AlertTriangle }
}

export default function EquipmentMaintenanceModal({ equipment, onClose }) {
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showScrapModal, setShowScrapModal] = useState(false)
  const [selectedRequestForScrap, setSelectedRequestForScrap] = useState(null)
  const queryClient = useQueryClient()

  const { data: maintenanceRequests = [], isLoading } = useQuery({
    queryKey: ['equipment-maintenance', equipment.id],
    queryFn: () => fetchEquipmentMaintenance(equipment.id)
  })

  const assignSelfMutation = useMutation({
    mutationFn: (id) => api.patch(`/maintenance/${id}/assign-self`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment-maintenance', equipment.id] })
      queryClient.invalidateQueries({ queryKey: ['kanban'] })
    }
  })

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => api.patch(`/maintenance/${id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment-maintenance', equipment.id] })
      queryClient.invalidateQueries({ queryKey: ['kanban'] })
      queryClient.invalidateQueries({ queryKey: ['equipment'] })
    }
  })

  const handleStatusChange = (requestId, newStatus) => {
    if (newStatus === 'SCRAP') {
      const request = maintenanceRequests.find(r => r.id === requestId)
      setSelectedRequestForScrap(request)
      setShowScrapModal(true)
    } else {
      updateStatusMutation.mutate({ id: requestId, status: newStatus })
    }
  }

  const handleAssignSelf = (requestId) => {
    assignSelfMutation.mutate(requestId)
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const isOverdue = (scheduledDate) => {
    return scheduledDate && new Date(scheduledDate) < new Date()
  }

  const openRequests = maintenanceRequests.filter(req => ['NEW', 'IN_PROGRESS'].includes(req.status))
  const closedRequests = maintenanceRequests.filter(req => ['REPAIRED', 'SCRAP'].includes(req.status))

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
      <div className="relative bg-white/95 backdrop-blur-sm border border-white/20 w-full max-w-4xl shadow-xl rounded-2xl max-h-[90vh] overflow-hidden">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-slate-200/50">
            <div className="flex items-center">
              <Wrench className="h-6 w-6 text-slate-700 mr-3" />
              <div>
                <h3 className="text-xl font-semibold text-slate-900">
                  Maintenance History
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  {equipment.name} • {equipment.category}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowCreateModal(true)}
                className="btn-primary inline-flex items-center text-sm"
              >
                <Plus className="h-4 w-4 mr-2" />
                New Request
              </button>
              <button
                onClick={onClose}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Equipment Info */}
          <div className="p-6 bg-slate-50/80 border-b border-slate-200/50">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="font-medium text-slate-700">Serial Number:</span>
                <p className="text-slate-600 font-mono">{equipment.serialNumber}</p>
              </div>
              <div>
                <span className="font-medium text-slate-700">Department:</span>
                <p className="text-slate-600">{equipment.department}</p>
              </div>
              <div>
                <span className="font-medium text-slate-700">Location:</span>
                <p className="text-slate-600">{equipment.location}</p>
              </div>
              <div>
                <span className="font-medium text-slate-700">Team:</span>
                <p className="text-slate-600">{equipment.maintenanceTeam.name}</p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {isLoading ? (
              <div className="animate-pulse space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-slate-100 rounded-lg p-4 h-24"></div>
                ))}
              </div>
            ) : (
              <div className="space-y-6">
                {/* Open Requests */}
                {openRequests.length > 0 && (
                  <div>
                    <h4 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
                      <AlertTriangle className="h-5 w-5 mr-2 text-amber-600" />
                      Open Requests ({openRequests.length})
                    </h4>
                    <div className="space-y-3">
                      {openRequests.map((request) => {
                        const StatusIcon = statusConfig[request.status].icon
                        const overdue = isOverdue(request.scheduledDate)
                        
                        return (
                          <div
                            key={request.id}
                            className={`bg-white/80 rounded-xl p-4 border transition-all hover:shadow-md ${
                              overdue ? 'border-red-200 bg-red-50/50' : 'border-slate-200/50'
                            }`}
                          >
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex-1">
                                <h5 className={`font-medium ${overdue ? 'text-red-900' : 'text-slate-900'}`}>
                                  {request.subject}
                                  {overdue && (
                                    <span className="ml-2 text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full font-bold">
                                      OVERDUE
                                    </span>
                                  )}
                                </h5>
                                <div className="flex items-center mt-2 space-x-4 text-sm text-slate-600">
                                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${statusConfig[request.status].color}`}>
                                    <StatusIcon className="h-3 w-3 mr-1" />
                                    {request.status.replace('_', ' ')}
                                  </span>
                                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                    request.type === 'PREVENTIVE' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'
                                  }`}>
                                    {request.type}
                                  </span>
                                  {request.assignedUser && (
                                    <span className="flex items-center">
                                      <User className="h-3 w-3 mr-1" />
                                      {request.assignedUser.name}
                                    </span>
                                  )}
                                </div>
                                {request.scheduledDate && (
                                  <div className={`flex items-center mt-2 text-xs ${
                                    overdue ? 'text-red-700 font-medium' : 'text-slate-500'
                                  }`}>
                                    <Clock className="h-3 w-3 mr-1" />
                                    Scheduled: {formatDate(request.scheduledDate)}
                                  </div>
                                )}
                              </div>
                              
                              {/* Action Buttons */}
                              <div className="flex space-x-2 ml-4">
                                {request.status === 'NEW' && !request.assignedUserId && (
                                  <button
                                    onClick={() => handleAssignSelf(request.id)}
                                    disabled={assignSelfMutation.isPending}
                                    className="text-xs bg-slate-700 hover:bg-slate-800 text-white px-3 py-1 rounded-md font-medium transition-colors disabled:opacity-50"
                                  >
                                    Assign to Me
                                  </button>
                                )}
                                
                                {request.status === 'IN_PROGRESS' && (
                                  <button
                                    onClick={() => handleStatusChange(request.id, 'REPAIRED')}
                                    disabled={updateStatusMutation.isPending}
                                    className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1 rounded-md font-medium transition-colors disabled:opacity-50"
                                  >
                                    Mark Repaired
                                  </button>
                                )}
                                
                                {['NEW', 'IN_PROGRESS'].includes(request.status) && (
                                  <button
                                    onClick={() => handleStatusChange(request.id, 'SCRAP')}
                                    disabled={updateStatusMutation.isPending}
                                    className="text-xs bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-md font-medium transition-colors disabled:opacity-50"
                                  >
                                    Mark as Scrap
                                  </button>
                                )}
                              </div>
                            </div>
                            
                            <div className="text-xs text-slate-500">
                              Created: {formatDate(request.createdAt)}
                              {request.duration > 0 && (
                                <span className="ml-4">Duration: {request.duration}h</span>
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Closed Requests */}
                {closedRequests.length > 0 && (
                  <div>
                    <h4 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
                      <CheckCircle className="h-5 w-5 mr-2 text-emerald-600" />
                      Completed Requests ({closedRequests.length})
                    </h4>
                    <div className="space-y-3">
                      {closedRequests.slice(0, 5).map((request) => {
                        const StatusIcon = statusConfig[request.status].icon
                        
                        return (
                          <div
                            key={request.id}
                            className="bg-white/60 rounded-lg p-4 border border-slate-200/30"
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <h5 className="font-medium text-slate-700">{request.subject}</h5>
                                <div className="flex items-center mt-2 space-x-4 text-sm text-slate-500">
                                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${statusConfig[request.status].color}`}>
                                    <StatusIcon className="h-3 w-3 mr-1" />
                                    {request.status}
                                  </span>
                                  {request.assignedUser && (
                                    <span className="flex items-center">
                                      <User className="h-3 w-3 mr-1" />
                                      {request.assignedUser.name}
                                    </span>
                                  )}
                                  {request.duration > 0 && (
                                    <span className="flex items-center">
                                      <Timer className="h-3 w-3 mr-1" />
                                      {request.duration}h
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="text-xs text-slate-400">
                                {request.completedAt ? formatDate(request.completedAt) : formatDate(request.updatedAt)}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                      {closedRequests.length > 5 && (
                        <div className="text-center text-sm text-slate-500 py-2">
                          ... and {closedRequests.length - 5} more completed requests
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Empty State */}
                {maintenanceRequests.length === 0 && (
                  <div className="text-center py-12">
                    <Wrench className="mx-auto h-12 w-12 text-slate-400 mb-4" />
                    <h3 className="text-lg font-medium text-slate-900 mb-2">No maintenance requests</h3>
                    <p className="text-slate-500 mb-6">
                      This equipment has no maintenance history yet.
                    </p>
                    <button
                      onClick={() => setShowCreateModal(true)}
                      className="btn-primary inline-flex items-center"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Create First Request
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Create Maintenance Modal */}
      {showCreateModal && (
        <CreateMaintenanceModal
          equipment={equipment}
          onClose={() => setShowCreateModal(false)}
        />
      )}

      {/* Scrap Confirmation Modal */}
      {showScrapModal && selectedRequestForScrap && (
        <ScrapConfirmationModal
          request={selectedRequestForScrap}
          onClose={() => {
            setShowScrapModal(false)
            setSelectedRequestForScrap(null)
          }}
        />
      )}
    </div>
  )
}