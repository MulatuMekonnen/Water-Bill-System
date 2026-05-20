'use client'

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

export default function UsageChart({ data }) {
  const defaultData = [
    { month: 'Jan', usage: 120 },
    { month: 'Feb', usage: 125 },
    { month: 'Mar', usage: 130 },
    { month: 'Apr', usage: 128 },
    { month: 'May', usage: 135 },
    { month: 'Jun', usage: 140 },
  ]

  const chartData = data && data.length > 0 ? data : defaultData

  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="month" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Area type="monotone" dataKey="usage" stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
      </AreaChart>
    </ResponsiveContainer>
  )
}