import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { X, AlertTriangle, Trash2 } from 'lucide-react'
import { api } from '../utils/api'

export default function ScrapConfirmationModal({ request, onClose }) {
  const [reason, setReason] = useState('')
  const queryClient = useQueryClient()
  
  const mutation = useMutation({
    mutationFn: ({ id, status }) => api.patch(`/maintenance/${id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment-maintenance'] })
      queryClient.invalidateQueries({ queryKey: ['kanban'] })
      queryClient.invalidateQueries({ queryKey: ['equipment'] })
      onClose()
    }
  })

  const handleConfirmScrap = () => {
    mutation.mutate({ id: request.id, status: 'SCRAP' })
  }

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
      <div className="relative bg-white/95 backdrop-blur-sm border border-white/20 w-full max-w-md shadow-xl rounded-2xl">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mr-4">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  Confirm Equipment Scrap
                </h3>
                <p className="text-sm text-slate-600">
                  This action cannot be undone
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mb-6 p-4 bg-red-50/80 backdrop-blur-sm rounded-xl border border-red-200/50">
            <h4 className="font-medium text-red-900 mb-2">Equipment will be marked as scrapped</h4>
            <div className="text-sm text-red-800 space-y-1">
              <p><span className="font-medium">Equipment:</span> {request.equipment.name}</p>
              <p><span className="font-medium">Serial:</span> {request.equipment.serialNumber}</p>
              <p><span className="font-medium">Request:</span> {request.subject}</p>
            </div>
          </div>

          <div className="mb-6">
            <h4 className="font-medium text-slate-900 mb-3">What happens when you scrap this equipment?</h4>
            <ul className="text-sm text-slate-600 space-y-2">
              <li className="flex items-start">
                <span className="w-2 h-2 bg-red-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                Equipment will be marked as <strong>SCRAPPED</strong> and removed from active use
              </li>
              <li className="flex items-start">
                <span className="w-2 h-2 bg-red-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                No new maintenance requests can be created for this equipment
              </li>
              <li className="flex items-start">
                <span className="w-2 h-2 bg-red-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                A system log entry will be created for audit purposes
              </li>
              <li className="flex items-start">
                <span className="w-2 h-2 bg-red-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                This action is <strong>permanent</strong> and cannot be reversed
              </li>
            </ul>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Reason for scrapping (optional)
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all bg-white/80 backdrop-blur-sm resize-none"
              rows="3"
              placeholder="e.g., Beyond repair, safety hazard, cost-prohibitive to fix..."
            />
          </div>

          {mutation.error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {mutation.error.message}
            </div>
          )}

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmScrap}
              disabled={mutation.isPending}
              className="inline-flex items-center px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              {mutation.isPending ? 'Scrapping...' : 'Confirm Scrap'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}