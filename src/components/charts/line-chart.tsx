"use client"

import * as React from "react"
import { Line, LineChart, CartesianGrid, XAxis, YAxis } from "recharts"

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

interface FinancialLineChartProps {
  data: Array<{
    date: string
    income: number
    expenses: number
    savings: number
  }>
  config: ChartConfig
}

export function FinancialLineChart({ data, config }: FinancialLineChartProps) {
  return (
    <ChartContainer
      config={config}
      className="aspect-auto h-[280px] w-full"
    >
      <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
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
          cursor={{ stroke: 'rgba(0,0,0,0.2)', strokeWidth: 1 }}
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
              indicator="line"
            />
          }
        />
        <Line
          dataKey="income"
          type="monotone"
          stroke="var(--color-income)"
          strokeWidth={3}
          dot={{ fill: "var(--color-income)", strokeWidth: 2, r: 4 }}
          activeDot={{ r: 6, fill: "var(--color-income)", strokeWidth: 2, stroke: "#fff" }}
        />
        <Line
          dataKey="expenses"
          type="monotone"
          stroke="var(--color-expenses)"
          strokeWidth={3}
          dot={{ fill: "var(--color-expenses)", strokeWidth: 2, r: 4 }}
          activeDot={{ r: 6, fill: "var(--color-expenses)", strokeWidth: 2, stroke: "#fff" }}
        />
        <Line
          dataKey="savings"
          type="monotone"
          stroke="var(--color-savings)"
          strokeWidth={2}
          strokeDasharray="6 4"
          dot={{ fill: "var(--color-savings)", strokeWidth: 2, r: 3 }}
          activeDot={{ r: 5, fill: "var(--color-savings)", strokeWidth: 2, stroke: "#fff" }}
        />
      </LineChart>
    </ChartContainer>
  )
}