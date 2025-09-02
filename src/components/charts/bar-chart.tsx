"use client"

import * as React from "react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

interface FinancialBarChartProps {
  data: Array<{
    date: string
    income: number
    expenses: number
    savings: number
  }>
  config: ChartConfig
}

export function FinancialBarChart({ data, config }: FinancialBarChartProps) {
  return (
    <ChartContainer
      config={config}
      className="aspect-auto h-[280px] w-full"
    >
      <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="date"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          minTickGap={32}
          tickFormatter={(value) => {
            const date = new Date(value)
            return date.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })
          }}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tickFormatter={(value) => `₱${(value / 1000).toFixed(0)}k`}
          domain={[0, 'dataMax']}
        />
        <ChartTooltip
          cursor={{ fill: 'rgba(0, 0, 0, 0.1)' }}
          content={
            <ChartTooltipContent
              labelFormatter={(value) => {
                return new Date(value).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              }}
              formatter={(value, name) => [
                new Intl.NumberFormat('en-PH', {
                  style: 'currency',
                  currency: 'PHP',
                }).format(value as number),
                name
              ]}
              indicator="dot"
            />
          }
        />
        <Bar
          dataKey="income"
          fill="var(--color-income)"
          radius={[2, 2, 0, 0]}
        />
        <Bar
          dataKey="expenses"
          fill="var(--color-expenses)"
          radius={[2, 2, 0, 0]}
        />
      </BarChart>
    </ChartContainer>
  )
}