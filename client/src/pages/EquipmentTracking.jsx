import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Search, Filter, Users, Building, Calendar, Shield, User, Wrench } from 'lucide-react'
import { api } from '../utils/api'

const fetchEquipment = () => api.get('/equipment')
const fetchEquipmentByDepartment = () => api.get('/equipment/by-department')
const fetchEquipmentByEmployee = () => api.get('/equipment/by-employee')

export default function EquipmentTracking() {
  const [viewMode, setViewMode] = useState('all') // all, department, employee
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedDepartment, setSelectedDepartment] = useState('')

  const { data: equipment = [], isLoading } = useQuery({
    queryKey: ['equipment'],
    queryFn: fetchEquipment
  })

  const { data: departmentGroups = [] } = useQuery({
    queryKey: ['equipment-by-department'],
    queryFn: fetchEquipmentByDepartment,
    enabled: viewMode === 'department'
  })

  const { data: employeeGroups = {} } = useQuery({
    queryKey: ['equipment-by-employee'],
    queryFn: fetchEquipmentByEmployee,
    enabled: viewMode === 'employee'
  })

  // Filter equipment based on search and department
  const filteredEquipment = equipment.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.serialNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.category.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesDepartment = !selectedDepartment || item.department === selectedDepartment
    return matchesSearch && matchesDepartment
  })

  // Get unique departments for filter
  const departments = [...new Set(equipment.map(item => item.department))]

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString()
  }

  const isWarrantyExpiring = (warrantyExpiry) => {
    if (!warrantyExpiry) return false
    const expiry = new Date(warrantyExpiry)
    const now = new Date()
    const threeMonthsFromNow = new Date(now.getTime() + (90 * 24 * 60 * 60 * 1000))
    return expiry <= threeMonthsFromNow && expiry > now
  }

  const isWarrantyExpired = (warrantyExpiry) => {
    if (!warrantyExpiry) return false
    return new Date(warrantyExpiry) < new Date()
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
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Equipment Tracking</h1>
        <p className="text-slate-600">
          Track equipment by department, employee, and maintenance status
        </p>
      </div>

      {/* Controls */}
      <div className="bg-white/60 backdrop-blur-sm rounded-xl p-6 border border-white/20 mb-8">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search equipment..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all bg-white/80"
              />
            </div>
          </div>

          {/* Department Filter */}
          <div className="lg:w-64">
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all bg-white/80"
            >
              <option value="">All Departments</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          {/* View Mode */}
          <div className="flex bg-slate-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('all')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setViewMode('department')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'department' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building className="h-4 w-4 mr-2 inline" />
              By Department
            </button>
            <button
              onClick={() => setViewMode('employee')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'employee' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="h-4 w-4 mr-2 inline" />
              By Employee
            </button>
          </div>
        </div>
      </div>

      {/* Equipment Display */}
      {viewMode === 'all' && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredEquipment.map((item) => (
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
                  <Shield className="h-4 w-4 mr-3 text-slate-400" />
                  <span>{item.category}</span>
                </div>
                <div className="flex items-center text-sm text-slate-600">
                  <User className="h-4 w-4 mr-3 text-slate-400" />
                  <span>{item.assignedEmployee?.name || 'Unassigned'}</span>
                </div>
                <div className="text-sm text-slate-600">
                  <span className="font-medium text-slate-700">Team:</span> {item.maintenanceTeam.name}
                </div>
                <div className="text-sm text-slate-600">
                  <span className="font-medium text-slate-700">Default Tech:</span> {item.defaultTechnician?.name || 'None'}
                </div>
              </div>

              {/* Warranty Status */}
              {item.warrantyExpiry && (
                <div className={`mb-4 p-3 rounded-lg text-sm ${
                  isWarrantyExpired(item.warrantyExpiry) 
                    ? 'bg-red-50 text-red-700 border border-red-200'
                    : isWarrantyExpiring(item.warrantyExpiry)
                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                }`}>
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-2" />
                    <span className="font-medium">
                      Warranty: {formatDate(item.warrantyExpiry)}
                      {isWarrantyExpired(item.warrantyExpiry) && ' (Expired)'}
                      {isWarrantyExpiring(item.warrantyExpiry) && ' (Expiring Soon)'}
                    </span>
                  </div>
                </div>
              )}

              {/* Maintenance Button */}
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  {item._count.maintenanceRequests} open requests
                </span>
                <button
                  disabled={item.scrapped}
                  className={`inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    item.scrapped
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      : 'bg-slate-700 hover:bg-slate-800 text-white'
                  }`}
                >
                  <Wrench className="h-4 w-4 mr-2" />
                  Maintenance
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Department View */}
      {viewMode === 'department' && (
        <div className="space-y-6">
          {departments.map(department => {
            const deptEquipment = equipment.filter(item => item.department === department)
            return (
              <div key={department} className="bg-white/60 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                <h3 className="text-xl font-semibold text-slate-900 mb-4 flex items-center">
                  <Building className="h-5 w-5 mr-2" />
                  {department} ({deptEquipment.length} items)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {deptEquipment.map(item => (
                    <div key={item.id} className="bg-white/80 p-4 rounded-lg border border-slate-200/50">
                      <h4 className="font-medium text-slate-900">{item.name}</h4>
                      <p className="text-sm text-slate-500">{item.category}</p>
                      <p className="text-xs text-slate-400 mt-1">
                        Assigned to: {item.assignedEmployee?.name || 'Unassigned'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Employee View */}
      {viewMode === 'employee' && (
        <div className="space-y-6">
          {Object.entries(employeeGroups).map(([employeeName, items]) => (
            <div key={employeeName} className="bg-white/60 backdrop-blur-sm rounded-xl p-6 border border-white/20">
              <h3 className="text-xl font-semibold text-slate-900 mb-4 flex items-center">
                <User className="h-5 w-5 mr-2" />
                {employeeName} ({items.length} items)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.map(item => (
                  <div key={item.id} className="bg-white/80 p-4 rounded-lg border border-slate-200/50">
                    <h4 className="font-medium text-slate-900">{item.name}</h4>
                    <p className="text-sm text-slate-500">{item.category}</p>
                    <p className="text-xs text-slate-400 mt-1">{item.department}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}