import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from "recharts";

export default function AnalyticsCharts({ pieData, monthlyChartData, t, hideBalance, animate }) {
  return (
  <div className="charts-grid">
    <div className="glass-card">
      <h3 style={{ textAlign: "center", marginTop: 0 }}>{t("distributionOverview")}</h3>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart><Pie isAnimationActive={animate} animationDuration={320} data={pieData} innerRadius={56} outerRadius={84} paddingAngle={3} dataKey="value"><Cell fill="#10b981" /><Cell fill="#ef4444" /><Cell fill="#f59e0b" /></Pie><Tooltip formatter={(v) => (hideBalance ? "₹••••" : `₹${Number(v).toLocaleString("en-IN")}`)} /><Legend /></PieChart>
      </ResponsiveContainer>
    </div>
    <div className="glass-card">
      <h3 style={{ textAlign: "center", marginTop: 0 }}>{t("monthlyIncomeExpense")}</h3>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={monthlyChartData}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" /><XAxis dataKey="name" tick={{ fontSize: 12, fill: "var(--muted)" }} /><YAxis hide={hideBalance} tick={{ fontSize: 12, fill: "var(--muted)" }} /><Tooltip formatter={(v) => (hideBalance ? "₹••••" : `₹${Number(v).toLocaleString("en-IN")}`)} /><Legend /><Bar isAnimationActive={animate} animationDuration={320} dataKey="income" name={t("income")} fill="#10b981" radius={[6, 6, 0, 0]} /><Bar isAnimationActive={animate} animationDuration={320} dataKey="expense" name={t("expense")} fill="#ef4444" radius={[6, 6, 0, 0]} /></BarChart>
      </ResponsiveContainer>
    </div>
  </div>
  );
}
