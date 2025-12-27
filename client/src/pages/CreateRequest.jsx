import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Calendar, Wrench } from 'lucide-react'
import { api } from '../utils/api'

const fetchEquipment = () => api.get('/equipment')

export default function CreateRequest() {
  const [formData, setFormData] = useState({
    subject: '',
    type: 'CORRECTIVE',
    equipmentId: '',
    assignedTechnician: '',
    scheduledDate: ''
  })
  const [selectedEquipment, setSelectedEquipment] = useState(null)
  
  const queryClient = useQueryClient()
  
  const { data: equipment = [] } = useQuery({
    queryKey: ['equipment'],
    queryFn: fetchEquipment
  })

  const mutation = useMutation({
    mutationFn: (data) => api.post('/maintenance', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kanban'] })
      queryClient.invalidateQueries({ queryKey: ['equipment'] })
      queryClient.invalidateQueries({ queryKey: ['calendar'] })
      // Reset form
      setFormData({
        subject: '',
        type: 'CORRECTIVE',
        equipmentId: '',
        assignedTechnician: '',
        scheduledDate: ''
      })
      setSelectedEquipment(null)
    }
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    mutation.mutate(formData)
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))

    // Auto-fill logic when equipment is selected
    if (name === 'equipmentId' && value) {
      const selected = equipment.find(eq => eq.id === value)
      setSelectedEquipment(selected)
    }
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Create Maintenance Request</h1>
          <p className="text-slate-600">
            Submit a new maintenance request for equipment repair or preventive maintenance
          </p>
        </div>

        <div className="bg-white/60 backdrop-blur-sm rounded-2xl shadow-sm border border-white/20 p-8">
          {mutation.error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {mutation.error.message}
            </div>
          )}

          {mutation.isSuccess && (
            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-700 text-sm">
              ✅ Maintenance request created successfully! Check the Kanban board to track progress.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Request Type */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-3">
                Request Type
              </label>
              <div className="grid grid-cols-2 gap-4">
                <label className={`relative flex cursor-pointer rounded-xl border p-4 focus:outline-none ${
                  formData.type === 'CORRECTIVE' 
                    ? 'border-slate-600 bg-slate-50' 
                    : 'border-slate-200 bg-white'
                }`}>
                  <input
                    type="radio"
                    name="type"
                    value="CORRECTIVE"
                    checked={formData.type === 'CORRECTIVE'}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  <div className="flex items-center">
                    <Wrench className="h-5 w-5 text-slate-600 mr-3" />
                    <div>
                      <div className="text-sm font-medium text-slate-900">Corrective</div>
                      <div className="text-xs text-slate-500">Fix broken equipment</div>
                    </div>
                  </div>
                </label>

                <label className={`relative flex cursor-pointer rounded-xl border p-4 focus:outline-none ${
                  formData.type === 'PREVENTIVE' 
                    ? 'border-slate-600 bg-slate-50' 
                    : 'border-slate-200 bg-white'
                }`}>
                  <input
                    type="radio"
                    name="type"
                    value="PREVENTIVE"
                    checked={formData.type === 'PREVENTIVE'}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  <div className="flex items-center">
                    <Calendar className="h-5 w-5 text-slate-600 mr-3" />
                    <div>
                      <div className="text-sm font-medium text-slate-900">Preventive</div>
                      <div className="text-xs text-slate-500">Scheduled maintenance</div>
                    </div>
                  </div>
                </label>
              </div>
            </div>

            {/* Equipment Selection */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Equipment
              </label>
              <select
                name="equipmentId"
                required
                value={formData.equipmentId}
                onChange={handleChange}
                className="select-field"
              >
                <option value="">Select equipment</option>
                {equipment.map(item => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.category}) - {item.location}
                  </option>
                ))}
              </select>
            </div>

            {/* Auto-filled Equipment Info */}
            {selectedEquipment && (
              <div className="p-4 bg-blue-50/80 backdrop-blur-sm rounded-xl border border-blue-200/50">
                <h4 className="font-medium text-slate-900 mb-2">Auto-filled Information</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-slate-700">Category:</span>
                    <span className="ml-2 text-slate-600">{selectedEquipment.category}</span>
                  </div>
                  <div>
                    <span className="font-medium text-slate-700">Department:</span>
                    <span className="ml-2 text-slate-600">{selectedEquipment.department}</span>
                  </div>
                  <div>
                    <span className="font-medium text-slate-700">Location:</span>
                    <span className="ml-2 text-slate-600">{selectedEquipment.location}</span>
                  </div>
                  <div>
                    <span className="font-medium text-slate-700">Maintenance Team:</span>
                    <span className="ml-2 text-slate-600">{selectedEquipment.maintenanceTeam.name}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Subject */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Subject
              </label>
              <input
                type="text"
                name="subject"
                required
                value={formData.subject}
                onChange={handleChange}
                className="input-field"
                placeholder="Describe the maintenance issue or task"
              />
            </div>

            {/* Assigned Technician */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Assigned Technician (Optional)
              </label>
              <input
                type="text"
                name="assignedTechnician"
                value={formData.assignedTechnician}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., John Smith (leave empty for later assignment)"
              />
            </div>

            {/* Scheduled Date for Preventive */}
            {formData.type === 'PREVENTIVE' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Scheduled Date
                </label>
                <input
                  type="datetime-local"
                  name="scheduledDate"
                  value={formData.scheduledDate}
                  onChange={handleChange}
                  className="input-field"
                  required={formData.type === 'PREVENTIVE'}
                />
                <p className="text-xs text-slate-500 mt-1">
                  This will appear on the calendar for technicians to see
                </p>
              </div>
            )}

            <div className="flex justify-end space-x-3 pt-6">
              <button
                type="submit"
                disabled={mutation.isPending}
                className="btn-primary disabled:opacity-50 flex items-center"
              >
                <Plus className="h-4 w-4 mr-2" />
                {mutation.isPending ? 'Creating...' : 'Create Request'}
              </button>
            </div>
          </form>
        </div>

        {/* Workflow Information */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white/60 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <h3 className="font-semibold text-slate-900 mb-3 flex items-center">
              <Wrench className="h-5 w-5 mr-2 text-orange-600" />
              Corrective Workflow
            </h3>
            <ol className="text-sm text-slate-600 space-y-2">
              <li>1. Request starts in <strong>New</strong> stage</li>
              <li>2. Technician assigns themselves</li>
              <li>3. Status moves to <strong>In Progress</strong></li>
              <li>4. Work is completed with hours logged</li>
              <li>5. Status moves to <strong>Repaired</strong></li>
            </ol>
          </div>

          <div className="bg-white/60 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <h3 className="font-semibold text-slate-900 mb-3 flex items-center">
              <Calendar className="h-5 w-5 mr-2 text-blue-600" />
              Preventive Workflow
            </h3>
            <ol className="text-sm text-slate-600 space-y-2">
              <li>1. Request created with scheduled date</li>
              <li>2. Appears on calendar view</li>
              <li>3. Technician sees scheduled task</li>
              <li>4. Same assignment and completion flow</li>
              <li>5. Helps prevent equipment failures</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  )
}