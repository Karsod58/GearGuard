import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { X, Timer, CheckCircle } from 'lucide-react'
import { api } from '../utils/api'

export default function CompleteRequestModal({ request, onClose }) {
  const [duration, setDuration] = useState(request.duration || 0)
  const queryClient = useQueryClient()
  
  const mutation = useMutation({
    mutationFn: (data) => api.patch(`/maintenance/${request.id}/complete`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kanban'] })
      queryClient.invalidateQueries({ queryKey: ['equipment'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      onClose()
    }
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    mutation.mutate({ duration: parseFloat(duration) || 0 })
  }

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
      <div className="relative bg-white/95 backdrop-blur-sm border border-white/20 w-full max-w-md shadow-xl rounded-2xl">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <CheckCircle className="h-6 w-6 text-emerald-600 mr-3" />
              <h3 className="text-xl font-semibold text-slate-900">
                Complete Request
              </h3>
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mb-6 p-4 bg-slate-50/80 backdrop-blur-sm rounded-xl border border-slate-200/50">
            <h4 className="font-medium text-slate-900 mb-2">{request.subject}</h4>
            <p className="text-sm text-slate-600">
              <span className="font-medium">Equipment:</span> {request.equipment.name}
            </p>
            <p className="text-sm text-slate-600">
              <span className="font-medium">Category:</span> {request.equipment.category}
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
                <Timer className="inline h-4 w-4 mr-2" />
                Duration (Hours)
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="input-field"
                placeholder="e.g., 2.5"
                required
              />
              <p className="text-xs text-slate-500 mt-1">
                Enter the total time spent on this maintenance task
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
                className="btn-primary disabled:opacity-50 bg-emerald-600 hover:bg-emerald-700"
              >
                {mutation.isPending ? 'Completing...' : 'Mark as Repaired'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}