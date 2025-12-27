import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Plus } from 'lucide-react'
import { api } from '../utils/api'
import ScheduleMaintenanceModal from '../components/ScheduleMaintenanceModal'

const fetchCalendarData = () => api.get('/calendar')

const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]

const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [showScheduleModal, setShowScheduleModal] = useState(false)
  const [selectedDate, setSelectedDate] = useState(null)
  
  const { data: requests = [], isLoading } = useQuery({
    queryKey: ['calendar'],
    queryFn: fetchCalendarData
  })

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()
  
  // Get first day of month and number of days
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const daysInMonth = lastDay.getDate()
  const startingDayOfWeek = firstDay.getDay()

  // Create calendar grid
  const calendarDays = []
  
  // Add empty cells for days before month starts
  for (let i = 0; i < startingDayOfWeek; i++) {
    calendarDays.push(null)
  }
  
  // Add days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day)
  }

  // Group requests by date
  const requestsByDate = requests.reduce((acc, request) => {
    const date = new Date(request.scheduledDate).toDateString()
    if (!acc[date]) acc[date] = []
    acc[date].push(request)
    return acc
  }, {})

  const navigateMonth = (direction) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev)
      newDate.setMonth(prev.getMonth() + direction)
      return newDate
    })
  }

  const getRequestsForDay = (day) => {
    if (!day) return []
    const date = new Date(year, month, day).toDateString()
    return requestsByDate[date] || []
  }

  const handleDateClick = (day) => {
    if (!day) return
    const clickedDate = new Date(year, month, day)
    setSelectedDate(clickedDate)
    setShowScheduleModal(true)
  }

  if (isLoading) {
    return (
      <div className="px-4 py-6 sm:px-0">
        <div className="animate-pulse">
          <div className="h-8 bg-slate-200 rounded w-1/4 mb-6"></div>
          <div className="bg-white/60 backdrop-blur-sm rounded-xl shadow-sm p-6 border border-white/20">
            <div className="h-6 bg-slate-200 rounded w-1/3 mb-4"></div>
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: 35 }).map((_, i) => (
                <div key={i} className="h-24 bg-slate-100 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Calendar</h1>
        <p className="text-slate-600">
          View scheduled preventive maintenance and click any date to schedule new maintenance
        </p>
      </div>

      <div className="bg-white/60 backdrop-blur-sm rounded-xl shadow-sm border border-white/20">
        {/* Calendar Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200/50">
          <h2 className="text-xl font-semibold text-slate-900">
            {monthNames[month]} {year}
          </h2>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => navigateMonth(-1)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => setCurrentDate(new Date())}
              className="px-4 py-2 text-sm bg-slate-700 text-white rounded-lg hover:bg-slate-800 transition-colors font-medium"
            >
              Today
            </button>
            <button
              onClick={() => navigateMonth(1)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="p-6">
          {/* Day Headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {dayNames.map(day => (
              <div key={day} className="p-3 text-center text-sm font-medium text-slate-500">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day, index) => {
              const dayRequests = getRequestsForDay(day)
              const isToday = day && 
                new Date().toDateString() === new Date(year, month, day).toDateString()
              const isPastDate = day && new Date(year, month, day) < new Date().setHours(0,0,0,0)

              return (
                <div
                  key={index}
                  onClick={() => handleDateClick(day)}
                  className={`min-h-28 p-3 border border-slate-200/50 rounded-lg transition-all cursor-pointer ${
                    day ? 'bg-white/80 hover:bg-white hover:shadow-sm' : 'bg-slate-50/50 cursor-default'
                  } ${isToday ? 'ring-2 ring-slate-500 bg-slate-50' : ''} ${
                    isPastDate ? 'opacity-60' : ''
                  }`}
                >
                  {day && (
                    <>
                      <div className={`text-sm font-medium mb-2 flex items-center justify-between ${
                        isToday ? 'text-slate-700' : 'text-slate-900'
                      }`}>
                        <span>{day}</span>
                        {!isPastDate && (
                          <Plus className="h-3 w-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                        )}
                      </div>
                      
                      <div className="space-y-1">
                        {dayRequests.map(request => {
                          const isOverdue = new Date(request.scheduledDate) < new Date()
                          return (
                            <div
                              key={request.id}
                              className={`text-xs p-2 rounded-md truncate transition-colors ${
                                isOverdue 
                                  ? 'bg-red-100 text-red-800 border border-red-200' 
                                  : 'bg-blue-100 text-blue-800 border border-blue-200'
                              }`}
                              title={`${request.subject} - ${request.equipment.name} ${isOverdue ? '(OVERDUE)' : ''}`}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="flex items-center">
                                <CalendarIcon className="h-3 w-3 mr-1 flex-shrink-0" />
                                <span className="truncate font-medium">{request.equipment.name}</span>
                              </div>
                              <div className="truncate text-xs opacity-75 mt-1">
                                {request.subject}
                              </div>
                              {isOverdue && (
                                <div className="text-xs font-bold mt-1">OVERDUE</div>
                              )}
                            </div>
                          )
                        })}
                      </div>

                      {/* Add button hint */}
                      {!isPastDate && dayRequests.length === 0 && (
                        <div className="flex items-center justify-center h-full opacity-0 hover:opacity-100 transition-opacity">
                          <div className="text-xs text-slate-400 text-center">
                            <Plus className="h-4 w-4 mx-auto mb-1" />
                            Click to schedule
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-6 bg-white/60 backdrop-blur-sm rounded-xl shadow-sm border border-white/20 p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Legend & Instructions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div className="flex items-center">
              <div className="w-4 h-4 bg-blue-100 border border-blue-200 rounded mr-3"></div>
              <span className="text-sm text-slate-600">Scheduled Maintenance</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 bg-red-100 border border-red-200 rounded mr-3"></div>
              <span className="text-sm text-slate-600">Overdue Maintenance</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 border-2 border-slate-500 rounded mr-3"></div>
              <span className="text-sm text-slate-600">Today</span>
            </div>
          </div>
          <div className="text-sm text-slate-600">
            <p className="font-medium mb-2">How to use:</p>
            <ul className="space-y-1 text-xs">
              <li>• Click any future date to schedule new maintenance</li>
              <li>• Hover over scheduled items to see details</li>
              <li>• Red items indicate overdue maintenance</li>
              <li>• Use navigation arrows to browse months</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Schedule Maintenance Modal */}
      {showScheduleModal && selectedDate && (
        <ScheduleMaintenanceModal
          selectedDate={selectedDate}
          onClose={() => {
            setShowScheduleModal(false)
            setSelectedDate(null)
          }}
        />
      )}
    </div>
  )
}