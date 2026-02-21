'use client'

import { useAuth } from '@/context/AuthContext'
import { useState, useEffect } from 'react'
import { Project, Invoice } from '@/types'
import { supabase } from '@/lib/supabase'

export default function DashboardPage() {
  const { user } = useAuth()
  const [projects, setProjects] = useState<Project[]>([])
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    console.log("DashboardPage - user:", user)
    if (user) {
      console.log("User Authenticated")
    }
  }, [user])

  const fetchData = async () => {
    try {
      const [projectsData, invoicesData] = await Promise.all([
        supabase
          .from('projects')
          .select('*')
          .eq('user_id', user!.id)
          .order('created_at', { ascending: false })
          .limit(5),
        supabase
          .from('invoices')
          .select('*')
          .eq('user_id', user!.id)
          .order('created_at', { ascending: false })
          .limit(5)
      ])

      setProjects(projectsData.data || [])
      setInvoices(invoicesData.data || [])
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const totalRevenue = invoices
    .filter(inv => inv.status === 'paid')
    .reduce((sum, inv) => sum + inv.amount, 0)

  const pendingRevenue = invoices
    .filter(inv => inv.status === 'pending')
    .reduce((sum, inv) => sum + inv.amount, 0)

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Bienvenido, {user?.name || user?.email}!
        </h1>
        <p className="mt-2 text-gray-600">
          Aquí está el resumen de tu actividad reciente
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Proyectos Activos</h3>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {projects.filter(p => p.status === 'active').length}
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Total Proyectos</h3>
          <p className="mt-2 text-3xl font-bold text-gray-900">{projects.length}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Ingresos Totales</h3>
          <p className="mt-2 text-3xl font-bold text-green-600">
            ${totalRevenue.toFixed(2)}
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Pendiente de Cobro</h3>
          <p className="mt-2 text-3xl font-bold text-yellow-600">
            ${pendingRevenue.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Recent Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Proyectos Recientes
          </h2>
          {projects.length === 0 ? (
            <p className="text-gray-500">No tienes proyectos aún</p>
          ) : (
            <div className="space-y-3">
              {projects.map((project) => (
                <div key={project.id} className="flex justify-between items-center">
                  <div>
                    <h4 className="font-medium text-gray-900">{project.name}</h4>
                    <p className="text-sm text-gray-500">
                      {project.budget ? `$${project.budget}` : 'Sin presupuesto'}
                    </p>
                  </div>
                  <span className={`px-2 py-1 text-xs font-medium rounded ${
                    project.status === 'active' 
                      ? 'bg-green-100 text-green-800'
                      : project.status === 'completed'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {project.status === 'active' ? 'Activo' : 
                     project.status === 'completed' ? 'Completado' : 'Archivado'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Facturas Recientes
          </h2>
          {invoices.length === 0 ? (
            <p className="text-gray-500">No tienes facturas aún</p>
          ) : (
            <div className="space-y-3">
              {invoices.map((invoice) => (
                <div key={invoice.id} className="flex justify-between items-center">
                  <div>
                    <h4 className="font-medium text-gray-900">
                      Factura #{invoice.invoice_number}
                    </h4>
                    <p className="text-sm text-gray-500">${invoice.amount}</p>
                  </div>
                  <span className={`px-2 py-1 text-xs font-medium rounded ${
                    invoice.status === 'paid' 
                      ? 'bg-green-100 text-green-800'
                      : invoice.status === 'pending'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {invoice.status === 'paid' ? 'Pagada' : 
                     invoice.status === 'pending' ? 'Pendiente' : 'Vencida'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}