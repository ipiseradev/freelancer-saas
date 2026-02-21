export interface User {
  id: string
  email: string
  name?: string
  subscription_tier: 'free' | 'pro' | 'agency'
  stripe_customer_id?: string
  created_at: string
  updated_at: string
}

export interface Project {
  id: string
  name: string
  description?: string
  status: 'active' | 'completed' | 'archived'
  budget?: number
  deadline?: string
  created_at: string
  updated_at: string
  user_id: string
}

export interface Task {
  id: string
  name: string
  description?: string
  status: 'todo' | 'in_progress' | 'completed'
  hours_logged: number
  created_at: string
  updated_at: string
  project_id: string
}

export interface TimeEntry {
  id: string
  description?: string
  start_time: string
  end_time?: string
  duration?: number
  created_at: string
  user_id: string
  task_id?: string
}

export interface Invoice {
  id: string
  invoice_number: string
  amount: number
  status: 'pending' | 'paid' | 'overdue'
  due_date: string
  created_at: string
  updated_at: string
  user_id: string
  project_id: string
  stripe_payment_id?: string
}