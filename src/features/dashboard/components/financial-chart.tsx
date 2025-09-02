"use client"

import * as React from "react"

import { useIsMobile } from "@/hooks/use-mobile"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ChartConfig } from "@/components/ui/chart"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/ui/toggle-group"
import { FinancialAreaChart, FinancialLineChart, FinancialBarChart } from "@/components/charts"

// Sample financial data - in real app, this would come from your API
const financialData = [
  { date: "2024-11-01", income: 24500, expenses: 12450, savings: 12050 },
  { date: "2024-11-02", income: 800, expenses: 1200, savings: 11650 },
  { date: "2024-11-03", income: 0, expenses: 800, savings: 10850 },
  { date: "2024-11-04", income: 0, expenses: 950, savings: 9900 },
  { date: "2024-11-05", income: 1200, expenses: 600, savings: 10500 },
  { date: "2024-11-06", income: 0, expenses: 1100, savings: 9400 },
  { date: "2024-11-07", income: 0, expenses: 750, savings: 8650 },
  { date: "2024-11-08", income: 500, expenses: 1300, savings: 7850 },
  { date: "2024-11-09", income: 0, expenses: 600, savings: 7250 },
  { date: "2024-11-10", income: 2000, expenses: 850, savings: 8400 },
  { date: "2024-11-11", income: 0, expenses: 900, savings: 7500 },
  { date: "2024-11-12", income: 0, expenses: 1200, savings: 6300 },
  { date: "2024-11-13", income: 1500, expenses: 700, savings: 7100 },
  { date: "2024-11-14", income: 0, expenses: 950, savings: 6150 },
  { date: "2024-11-15", income: 3000, expenses: 1100, savings: 8050 },
  { date: "2024-11-16", income: 0, expenses: 800, savings: 7250 },
  { date: "2024-11-17", income: 0, expenses: 650, savings: 6600 },
  { date: "2024-11-18", income: 800, expenses: 1200, savings: 6200 },
  { date: "2024-11-19", income: 0, expenses: 500, savings: 5700 },
  { date: "2024-11-20", income: 2500, expenses: 900, savings: 7300 },
  { date: "2024-11-21", income: 0, expenses: 750, savings: 6550 },
  { date: "2024-11-22", income: 0, expenses: 1100, savings: 5450 },
  { date: "2024-11-23", income: 1200, expenses: 800, savings: 5850 },
  { date: "2024-11-24", income: 0, expenses: 600, savings: 5250 },
  { date: "2024-11-25", income: 4000, expenses: 1500, savings: 7750 },
  { date: "2024-11-26", income: 0, expenses: 950, savings: 6800 },
  { date: "2024-11-27", income: 0, expenses: 700, savings: 6100 },
  { date: "2024-11-28", income: 1800, expenses: 1200, savings: 6700 },
  { date: "2024-11-29", income: 0, expenses: 850, savings: 5850 },
  { date: "2024-11-30", income: 0, expenses: 1000, savings: 4850 },
]

const chartConfig = {
  financial: {
    label: "Financial Flow",
  },
  income: {
    label: "Income",
    color: "hsl(142 71% 45%)", // Green - matches card text color
  },
  expenses: {
    label: "Expenses", 
    color: "hsl(0 84% 60%)", // Red - matches card text color
  },
  savings: {
    label: "Net Balance",
    color: "hsl(217 91% 60%)", // Blue - matches card theme
  },
} satisfies ChartConfig

type ChartType = "area" | "line" | "bar"

export function FinancialChart() {
  const isMobile = useIsMobile()
  const [timeRange, setTimeRange] = React.useState("30d")
  const [chartType, setChartType] = React.useState<ChartType>("area")

  React.useEffect(() => {
    if (isMobile) {
      setTimeRange("7d")
    }
  }, [isMobile])

  const filteredData = financialData.filter((item) => {
    const date = new Date(item.date)
    const referenceDate = new Date("2024-11-30")
    let daysToSubtract = 30
    if (timeRange === "90d") {
      daysToSubtract = 90
    } else if (timeRange === "7d") {
      daysToSubtract = 7
    }
    const startDate = new Date(referenceDate)
    startDate.setDate(startDate.getDate() - daysToSubtract)
    return date >= startDate
  })

  const renderChart = () => {
    switch (chartType) {
      case "area":
        return <FinancialAreaChart data={filteredData} config={chartConfig} />
      case "line":
        return <FinancialLineChart data={filteredData} config={chartConfig} />
      case "bar":
        return <FinancialBarChart data={filteredData} config={chartConfig} />
      default:
        return null
    }
  }

  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle>Financial Overview</CardTitle>
        <CardDescription>
          <span className="hidden @[540px]/card:block">
            Income, expenses, and balance trend
          </span>
          <span className="@[540px]/card:hidden">Financial trend</span>
        </CardDescription>
        <CardAction className="flex flex-col gap-2 @[540px]/card:flex-row">
          {/* Chart Type Selector */}
          <Select value={chartType} onValueChange={(value: ChartType) => setChartType(value)}>
            <SelectTrigger
              className="w-32"
              size="sm"
              aria-label="Select chart type"
            >
              <SelectValue placeholder="Chart type" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="area" className="rounded-lg">
                Area Chart
              </SelectItem>
              <SelectItem value="line" className="rounded-lg">
                Line Chart
              </SelectItem>
              <SelectItem value="bar" className="rounded-lg">
                Bar Chart
              </SelectItem>
            </SelectContent>
          </Select>

          {/* Time Range Selector */}
          <ToggleGroup
            type="single"
            value={timeRange}
            onValueChange={setTimeRange}
            variant="outline"
            className="hidden *:data-[slot=toggle-group-item]:!px-4 @[767px]/card:flex"
          >
            <ToggleGroupItem value="7d">7 days</ToggleGroupItem>
            <ToggleGroupItem value="30d">30 days</ToggleGroupItem>
            <ToggleGroupItem value="90d">90 days</ToggleGroupItem>
          </ToggleGroup>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger
              className="flex w-32 **:data-[slot=select-value]:block **:data-[slot=select-value]:truncate @[767px]/card:hidden"
              size="sm"
              aria-label="Select time range"
            >
              <SelectValue placeholder="30 days" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="7d" className="rounded-lg">
                Last 7 days
              </SelectItem>
              <SelectItem value="30d" className="rounded-lg">
                Last 30 days
              </SelectItem>
              <SelectItem value="90d" className="rounded-lg">
                Last 90 days
              </SelectItem>
            </SelectContent>
          </Select>
        </CardAction>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        {renderChart()}
      </CardContent>
    </Card>
  )
}