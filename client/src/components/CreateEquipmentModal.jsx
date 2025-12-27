import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { X } from 'lucide-react'
import { api } from '../utils/api'

export default function CreateEquipmentModal({ teams, onClose }) {
  const [formData, setFormData] = useState({
    name: '',
    serialNumber: '',
    department: '',
    location: '',
    category: '',
    maintenanceTeamId: ''
  })
  
  const queryClient = useQueryClient()
  
  const mutation = useMutation({
    mutationFn: (data) => api.post('/equipment', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment'] })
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
            <h3 className="text-xl font-semibold text-slate-900">Add New Equipment</h3>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {mutation.error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {mutation.error.message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Equipment Name
              </label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., Generator Unit A1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Serial Number
              </label>
              <input
                type="text"
                name="serialNumber"
                required
                value={formData.serialNumber}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., GEN-001-A1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Department
              </label>
              <input
                type="text"
                name="department"
                required
                value={formData.department}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., Power Systems"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Location
              </label>
              <input
                type="text"
                name="location"
                required
                value={formData.location}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., Building A - Basement"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Category
              </label>
              <input
                type="text"
                name="category"
                required
                value={formData.category}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., Generator, Printer, HVAC"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Maintenance Team
              </label>
              <select
                name="maintenanceTeamId"
                required
                value={formData.maintenanceTeamId}
                onChange={handleChange}
                className="select-field"
              >
                <option value="">Select a team</option>
                {teams.map(team => (
                  <option key={team.id} value={team.id}>
                    {team.name}
                  </option>
                ))}
              </select>
            </div>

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
                {mutation.isPending ? 'Creating...' : 'Create Equipment'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}