import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Wrench, AlertCircle, MapPin, Building } from 'lucide-react'
import { api } from '../utils/api'
import CreateEquipmentModal from '../components/CreateEquipmentModal'
import EquipmentMaintenanceModal from '../components/EquipmentMaintenanceModal'

const fetchEquipment = () => api.get('/equipment')
const fetchTeams = () => api.get('/teams')

export default function Equipment() {
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false)
  const [selectedEquipment, setSelectedEquipment] = useState(null)
  const queryClient = useQueryClient()

  const { data: equipment = [], isLoading } = useQuery({
    queryKey: ['equipment'],
    queryFn: fetchEquipment
  })

  const { data: teams = [] } = useQuery({
    queryKey: ['teams'],
    queryFn: fetchTeams
  })

  const handleMaintenanceClick = (eq) => {
    setSelectedEquipment(eq)
    setShowMaintenanceModal(true)
  }

  if (isLoading) {
    return (
      <div className="px-4 py-6 sm:px-0">
        <div className="animate-pulse">
          <div className="h-8 bg-slate-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white/60 backdrop-blur-sm p-6 rounded-xl shadow-sm border border-white/20">
                <div className="h-4 bg-slate-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-slate-200 rounded w-1/2 mb-4"></div>
                <div className="h-8 bg-slate-200 rounded w-full"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      {/* Header */}
      <div className="sm:flex sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Equipment</h1>
          <p className="text-slate-600">
            Manage all equipment and their maintenance status
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary inline-flex items-center"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Equipment
          </button>
        </div>
      </div>

      {/* Equipment Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {equipment.map((item) => (
          <div
            key={item.id}
            className={`bg-white/60 backdrop-blur-sm rounded-xl shadow-sm border p-6 hover:shadow-md transition-all ${
              item.scrapped ? 'border-red-200 bg-red-50/50' : 'border-white/20'
            }`}
          >
            {/* Equipment Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className={`text-lg font-semibold ${
                  item.scrapped ? 'text-red-900' : 'text-slate-900'
                }`}>
                  {item.name}
                  {item.scrapped && (
                    <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
                      SCRAPPED
                    </span>
                  )}
                </h3>
                <p className="text-sm text-slate-500 font-mono mt-1">
                  {item.serialNumber}
                </p>
              </div>
            </div>

            {/* Equipment Details */}
            <div className="space-y-3 mb-6">
              <div className="flex items-center text-sm text-slate-600">
                <Building className="h-4 w-4 mr-3 text-slate-400" />
                <span>{item.department}</span>
              </div>
              <div className="flex items-center text-sm text-slate-600">
                <MapPin className="h-4 w-4 mr-3 text-slate-400" />
                <span>{item.location}</span>
              </div>
              <div className="text-sm text-slate-600">
                <span className="font-medium text-slate-700">Category:</span> {item.category}
              </div>
              <div className="text-sm text-slate-600">
                <span className="font-medium text-slate-700">Team:</span> {item.maintenanceTeam.name}
              </div>
            </div>

            {/* Maintenance Button */}
            <button
              onClick={() => handleMaintenanceClick(item)}
              disabled={item.scrapped}
              className={`w-full inline-flex items-center justify-center px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                item.scrapped
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : 'bg-slate-700 hover:bg-slate-800 text-white shadow-sm hover:shadow-md'
              }`}
            >
              <Wrench className="h-4 w-4 mr-2" />
              Maintenance
              {item._count.maintenanceRequests > 0 && !item.scrapped && (
                <span className="ml-2 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-slate-700 bg-white rounded-full">
                  {item._count.maintenanceRequests}
                </span>
              )}
            </button>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {equipment.length === 0 && (
        <div className="text-center py-12">
          <div className="bg-white/60 backdrop-blur-sm rounded-xl p-8 border border-white/20">
            <AlertCircle className="mx-auto h-12 w-12 text-slate-400 mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">No equipment</h3>
            <p className="text-slate-500 mb-6">
              Get started by adding your first piece of equipment.
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary inline-flex items-center"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Equipment
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      {showCreateModal && (
        <CreateEquipmentModal
          teams={teams}
          onClose={() => setShowCreateModal(false)}
        />
      )}

      {showMaintenanceModal && selectedEquipment && (
        <EquipmentMaintenanceModal
          equipment={selectedEquipment}
          onClose={() => {
            setShowMaintenanceModal(false)
            setSelectedEquipment(null)
          }}
        />
      )}
    </div>
  )
}