import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { X } from 'lucide-react'
import { api } from '../utils/api'

export default function CreateMaintenanceModal({ equipment, onClose }) {
  const [formData, setFormData] = useState({
    subject: '',
    type: 'CORRECTIVE',
    equipmentId: equipment.id,
    assignedTechnician: '',
    scheduledDate: ''
  })
  
  const queryClient = useQueryClient()
  
  const mutation = useMutation({
    mutationFn: (data) => api.post('/maintenance', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment'] })
      queryClient.invalidateQueries({ queryKey: ['kanban'] })
      queryClient.invalidateQueries({ queryKey: ['calendar'] })
      onClose()
    }
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    mutation.mutate(formData)
  }

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
      <div className="relative bg-white/95 backdrop-blur-sm border border-white/20 w-full max-w-md shadow-xl rounded-2xl">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-slate-900">
              Create Maintenance Request
            </h3>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mb-6 p-4 bg-slate-50/80 backdrop-blur-sm rounded-xl border border-slate-200/50">
            <p className="text-sm text-slate-600">
              <span className="font-medium text-slate-700">Equipment:</span> {equipment.name}
            </p>
            <p className="text-sm text-slate-600">
              <span className="font-medium text-slate-700">Category:</span> {equipment.category}
            </p>
            <p className="text-sm text-slate-600">
              <span className="font-medium text-slate-700">Team:</span> {equipment.maintenanceTeam.name}
            </p>
          </div>

          {mutation.error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {mutation.error.message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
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

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Type
              </label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="select-field"
              >
                <option value="CORRECTIVE">Corrective</option>
                <option value="PREVENTIVE">Preventive</option>
              </select>
            </div>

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
                placeholder="e.g., John Smith"
              />
            </div>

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
                />
              </div>
            )}

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={mutation.isPending}
                className="btn-primary disabled:opacity-50"
              >
                {mutation.isPending ? 'Creating...' : 'Create Request'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}