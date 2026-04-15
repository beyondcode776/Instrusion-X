import { PieChart, Pie, Cell } from "recharts";

const data = [
  { name: "Critical", value: 5 },
  { name: "High", value: 10 },
  { name: "Medium", value: 15 },
];

export default function Charts() {
  return (
    <div className="bg-black/40 p-4 rounded-xl">
      <h2>Severity Chart</h2>
      <PieChart width={200} height={200}>
        <Pie data={data} dataKey="value" outerRadius={80}>
          {data.map((entry, index) => (
            <Cell key={index} />
          ))}
        </Pie>
      </PieChart>
    </div>
  );
}