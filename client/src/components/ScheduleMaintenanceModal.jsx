import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { X, Calendar, Clock } from 'lucide-react'
import { api } from '../utils/api'

const fetchEquipment = () => api.get('/equipment')

export default function ScheduleMaintenanceModal({ selectedDate, onClose }) {
  const [formData, setFormData] = useState({
    subject: '',
    equipmentId: '',
    assignedTechnician: '',
    scheduledTime: '09:00'
  })
  
  const queryClient = useQueryClient()
  
  const { data: equipment = [] } = useQuery({
    queryKey: ['equipment'],
    queryFn: fetchEquipment
  })

  const mutation = useMutation({
    mutationFn: (data) => api.post('/maintenance', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar'] })
      queryClient.invalidateQueries({ queryKey: ['kanban'] })
      queryClient.invalidateQueries({ queryKey: ['equipment'] })
      onClose()
    }
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    
    // Combine selected date with time
    const scheduledDateTime = new Date(selectedDate)
    const [hours, minutes] = formData.scheduledTime.split(':')
    scheduledDateTime.setHours(parseInt(hours), parseInt(minutes))
    
    mutation.mutate({
      ...formData,
      type: 'PREVENTIVE',
      scheduledDate: scheduledDateTime.toISOString()
    })
  }

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
      <div className="relative bg-white/95 backdrop-blur-sm border border-white/20 w-full max-w-md shadow-xl rounded-2xl">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <Calendar className="h-6 w-6 text-blue-600 mr-3" />
              <h3 className="text-xl font-semibold text-slate-900">
                Schedule Maintenance
              </h3>
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mb-6 p-4 bg-blue-50/80 backdrop-blur-sm rounded-xl border border-blue-200/50">
            <div className="flex items-center text-blue-700">
              <Calendar className="h-4 w-4 mr-2" />
              <span className="font-medium">Selected Date:</span>
            </div>
            <p className="text-blue-900 font-semibold mt-1">
              {formatDate(selectedDate)}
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
                Equipment
              </label>
              <select
                name="equipmentId"
                required
                value={formData.equipmentId}
                onChange={handleChange}
                className="select-field"
              >
                <option value="">Select equipment for maintenance</option>
                {equipment.filter(item => !item.scrapped).map(item => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.category}) - {item.department}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Maintenance Subject
              </label>
              <input
                type="text"
                name="subject"
                required
                value={formData.subject}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., Monthly inspection, Filter replacement"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                <Clock className="inline h-4 w-4 mr-1" />
                Scheduled Time
              </label>
              <input
                type="time"
                name="scheduledTime"
                value={formData.scheduledTime}
                onChange={handleChange}
                className="input-field"
              />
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
                placeholder="e.g., John Smith (leave empty for team assignment)"
              />
            </div>

            <div className="bg-slate-50/80 p-4 rounded-xl border border-slate-200/50">
              <h4 className="font-medium text-slate-900 mb-2">Preventive Maintenance</h4>
              <p className="text-sm text-slate-600">
                This will create a scheduled preventive maintenance request that appears on the calendar 
                and can be picked up by the appropriate maintenance team.
              </p>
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
                className="btn-primary disabled:opacity-50 bg-blue-600 hover:bg-blue-700"
              >
                {mutation.isPending ? 'Scheduling...' : 'Schedule Maintenance'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}