import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { BarChart3, PieChart, TrendingUp, Users, Settings, Calendar } from 'lucide-react'
import { api } from '../utils/api'

const fetchReportsData = () => api.get('/reports')

export default function Reports() {
  const [activeTab, setActiveTab] = useState('teams')
  
  const { data: reportsData, isLoading } = useQuery({
    queryKey: ['reports'],
    queryFn: fetchReportsData
  })

  if (isLoading) {
    return (
      <div className="px-4 py-6 sm:px-0">
        <div className="animate-pulse">
          <div className="h-8 bg-slate-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white/60 backdrop-blur-sm p-6 rounded-xl shadow-sm border border-white/20">
                <div className="h-4 bg-slate-200 rounded w-3/4 mb-4"></div>
                <div className="h-32 bg-slate-100 rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  const tabs = [
    { id: 'teams', label: 'By Team', icon: Users },
    { id: 'categories', label: 'By Category', icon: Settings },
    { id: 'status', label: 'By Status', icon: TrendingUp },
    { id: 'timeline', label: 'Timeline', icon: Calendar }
  ]

  // Calculate max value for bar chart scaling
  const getMaxValue = (data) => {
    if (!data || data.length === 0) return 1
    return Math.max(...data.map(item => item.count))
  }

  // Generate colors for charts
  const getColor = (index) => {
    const colors = [
      'bg-blue-500', 'bg-emerald-500', 'bg-purple-500', 'bg-orange-500',
      'bg-pink-500', 'bg-indigo-500', 'bg-teal-500', 'bg-red-500'
    ]
    return colors[index % colors.length]
  }

  const getBorderColor = (index) => {
    const colors = [
      'border-blue-200', 'border-emerald-200', 'border-purple-200', 'border-orange-200',
      'border-pink-200', 'border-indigo-200', 'border-teal-200', 'border-red-200'
    ]
    return colors[index % colors.length]
  }

  const getTextColor = (index) => {
    const colors = [
      'text-blue-700', 'text-emerald-700', 'text-purple-700', 'text-orange-700',
      'text-pink-700', 'text-indigo-700', 'text-teal-700', 'text-red-700'
    ]
    return colors[index % colors.length]
  }

  const renderBarChart = (data, title) => {
    const maxValue = getMaxValue(data)
    
    return (
      <div className="bg-white/60 backdrop-blur-sm rounded-xl p-6 border border-white/20">
        <h3 className="text-lg font-semibold text-slate-900 mb-6 flex items-center">
          <BarChart3 className="h-5 w-5 mr-2" />
          {title}
        </h3>
        <div className="space-y-4">
          {data?.map((item, index) => (
            <div key={item.name} className="flex items-center">
              <div className="w-24 text-sm font-medium text-slate-700 truncate">
                {item.name}
              </div>
              <div className="flex-1 mx-4">
                <div className="bg-slate-100 rounded-full h-6 relative overflow-hidden">
                  <div
                    className={`h-full ${getColor(index)} transition-all duration-500 ease-out flex items-center justify-end pr-2`}
                    style={{ width: `${(item.count / maxValue) * 100}%` }}
                  >
                    <span className="text-white text-xs font-bold">
                      {item.count}
                    </span>
                  </div>
                </div>
              </div>
              <div className="w-12 text-right text-sm font-bold text-slate-600">
                {item.count}
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  const renderPieChart = (data, title) => {
    const total = data?.reduce((sum, item) => sum + item.count, 0) || 1
    
    return (
      <div className="bg-white/60 backdrop-blur-sm rounded-xl p-6 border border-white/20">
        <h3 className="text-lg font-semibold text-slate-900 mb-6 flex items-center">
          <PieChart className="h-5 w-5 mr-2" />
          {title}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Pie Chart Visual */}
          <div className="flex items-center justify-center">
            <div className="relative w-32 h-32">
              <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
                {data?.map((item, index) => {
                  const percentage = (item.count / total) * 100
                  const strokeDasharray = `${percentage} ${100 - percentage}`
                  const strokeDashoffset = data.slice(0, index).reduce((sum, prev) => sum + (prev.count / total) * 100, 0)
                  
                  return (
                    <circle
                      key={item.name}
                      cx="50"
                      cy="50"
                      r="15.915"
                      fill="transparent"
                      stroke={getColor(index).replace('bg-', '#')}
                      strokeWidth="8"
                      strokeDasharray={strokeDasharray}
                      strokeDashoffset={-strokeDashoffset}
                      className="transition-all duration-500"
                    />
                  )
                })}
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-lg font-bold text-slate-900">{total}</div>
                  <div className="text-xs text-slate-500">Total</div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Legend */}
          <div className="space-y-3">
            {data?.map((item, index) => {
              const percentage = ((item.count / total) * 100).toFixed(1)
              return (
                <div key={item.name} className="flex items-center">
                  <div className={`w-4 h-4 rounded-full ${getColor(index)} mr-3`}></div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-slate-900">{item.name}</div>
                    <div className="text-xs text-slate-500">{item.count} requests ({percentage}%)</div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Reports & Analytics</h1>
        <p className="text-slate-600">
          Analyze maintenance requests and equipment performance
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white/60 backdrop-blur-sm rounded-xl p-2 border border-white/20 mb-8">
        <div className="flex space-x-1">
          {tabs.map(tab => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-slate-700 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-4 w-4 mr-2" />
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Report Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {activeTab === 'teams' && (
          <>
            {renderBarChart(reportsData?.requestsByTeam, 'Requests by Maintenance Team')}
            {renderPieChart(reportsData?.requestsByTeam, 'Team Distribution')}
          </>
        )}

        {activeTab === 'categories' && (
          <>
            {renderBarChart(reportsData?.requestsByCategory, 'Requests by Equipment Category')}
            {renderPieChart(reportsData?.requestsByCategory, 'Category Distribution')}
          </>
        )}

        {activeTab === 'status' && (
          <>
            {renderBarChart(reportsData?.requestsByStatus, 'Requests by Status')}
            {renderPieChart(reportsData?.requestsByStatus, 'Status Distribution')}
          </>
        )}

        {activeTab === 'timeline' && (
          <div className="lg:col-span-2">
            <div className="bg-white/60 backdrop-blur-sm rounded-xl p-6 border border-white/20">
              <h3 className="text-lg font-semibold text-slate-900 mb-6 flex items-center">
                <Calendar className="h-5 w-5 mr-2" />
                Requests Timeline (Last 30 Days)
              </h3>
              <div className="space-y-4">
                {reportsData?.requestsByDate?.map((item, index) => (
                  <div key={item.date} className="flex items-center">
                    <div className="w-20 text-sm font-medium text-slate-700">
                      {new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </div>
                    <div className="flex-1 mx-4">
                      <div className="bg-slate-100 rounded-full h-4 relative overflow-hidden">
                        <div
                          className="h-full bg-blue-500 transition-all duration-500 ease-out"
                          style={{ width: `${(item.count / getMaxValue(reportsData?.requestsByDate)) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="w-8 text-right text-sm font-bold text-slate-600">
                      {item.count}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
        <div className="bg-white/60 backdrop-blur-sm rounded-xl p-6 border border-white/20 text-center">
          <div className="text-2xl font-bold text-slate-900">{reportsData?.totalRequests || 0}</div>
          <div className="text-sm text-slate-600">Total Requests</div>
        </div>
        <div className="bg-white/60 backdrop-blur-sm rounded-xl p-6 border border-white/20 text-center">
          <div className="text-2xl font-bold text-emerald-600">{reportsData?.completedRequests || 0}</div>
          <div className="text-sm text-slate-600">Completed</div>
        </div>
        <div className="bg-white/60 backdrop-blur-sm rounded-xl p-6 border border-white/20 text-center">
          <div className="text-2xl font-bold text-amber-600">{reportsData?.pendingRequests || 0}</div>
          <div className="text-sm text-slate-600">In Progress</div>
        </div>
        <div className="bg-white/60 backdrop-blur-sm rounded-xl p-6 border border-white/20 text-center">
          <div className="text-2xl font-bold text-red-600">{reportsData?.overdueRequests || 0}</div>
          <div className="text-sm text-slate-600">Overdue</div>
        </div>
      </div>
    </div>
  )
}