import { useQuery } from '@tanstack/react-query'
import { Settings, AlertTriangle, CheckCircle, TrendingUp } from 'lucide-react'
import { api } from '../utils/api'

const fetchDashboardStats = () => api.get('/dashboard')

export default function Dashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: fetchDashboardStats
  })

  if (isLoading) {
    return (
      <div className="px-4 py-6 sm:px-0">
        <div className="animate-pulse">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white/60 backdrop-blur-sm overflow-hidden shadow-sm rounded-xl border border-white/20">
                <div className="p-6">
                  <div className="h-4 bg-slate-200 rounded w-3/4 mb-3"></div>
                  <div className="h-8 bg-slate-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  const statCards = [
    {
      name: 'Total Equipment',
      value: stats?.equipmentCount || 0,
      icon: Settings,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-100'
    },
    {
      name: 'Open Requests',
      value: stats?.openRequests || 0,
      icon: AlertTriangle,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-100'
    },
    {
      name: 'Total Requests',
      value: stats?.totalRequests || 0,
      icon: CheckCircle,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
      borderColor: 'border-emerald-100'
    }
  ]

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Dashboard</h1>
        <p className="text-slate-600">
          Welcome to GearGuard - Your ultimate maintenance tracking solution
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 mb-8">
        {statCards.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.name} className="bg-white/60 backdrop-blur-sm overflow-hidden shadow-sm rounded-xl border border-white/20 hover:shadow-md transition-all">
              <div className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className={`p-3 rounded-xl ${stat.bgColor} border ${stat.borderColor}`}>
                      <Icon className={`h-6 w-6 ${stat.color}`} />
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-slate-500 truncate">
                        {stat.name}
                      </dt>
                      <dd className="text-3xl font-bold text-slate-900">
                        {stat.value}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Quick Actions */}
      <div className="bg-white/60 backdrop-blur-sm shadow-sm rounded-xl border border-white/20">
        <div className="px-6 py-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <a
              href="/equipment"
              className="group relative bg-white/80 p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-slate-500 rounded-xl border border-slate-200/50 hover:border-slate-300/50 hover:shadow-md transition-all"
            >
              <div>
                <span className="rounded-xl inline-flex p-3 bg-blue-50 text-blue-700 ring-1 ring-blue-100">
                  <Settings className="h-6 w-6" />
                </span>
              </div>
              <div className="mt-4">
                <h3 className="text-lg font-medium text-slate-900 group-hover:text-slate-700">
                  Manage Equipment
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  View and manage all equipment in your facility
                </p>
              </div>
            </a>

            <a
              href="/kanban"
              className="group relative bg-white/80 p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-slate-500 rounded-xl border border-slate-200/50 hover:border-slate-300/50 hover:shadow-md transition-all"
            >
              <div>
                <span className="rounded-xl inline-flex p-3 bg-amber-50 text-amber-700 ring-1 ring-amber-100">
                  <AlertTriangle className="h-6 w-6" />
                </span>
              </div>
              <div className="mt-4">
                <h3 className="text-lg font-medium text-slate-900 group-hover:text-slate-700">
                  Kanban Board
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Track maintenance requests through workflow stages
                </p>
              </div>
            </a>

            <a
              href="/calendar"
              className="group relative bg-white/80 p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-slate-500 rounded-xl border border-slate-200/50 hover:border-slate-300/50 hover:shadow-md transition-all"
            >
              <div>
                <span className="rounded-xl inline-flex p-3 bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100">
                  <CheckCircle className="h-6 w-6" />
                </span>
              </div>
              <div className="mt-4">
                <h3 className="text-lg font-medium text-slate-900 group-hover:text-slate-700">
                  Calendar View
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Schedule and view preventive maintenance
                </p>
              </div>
            </a>

            <div className="group relative bg-white/80 p-6 rounded-xl border border-slate-200/50">
              <div>
                <span className="rounded-xl inline-flex p-3 bg-slate-50 text-slate-700 ring-1 ring-slate-100">
                  <TrendingUp className="h-6 w-6" />
                </span>
              </div>
              <div className="mt-4">
                <h3 className="text-lg font-medium text-slate-900">
                  Analytics
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Coming soon - Advanced reporting and insights
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}