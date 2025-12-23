import { formatINR } from "../utils/formatINR";

function ExpenseCard({ title, amount, category, date }) {
  return (
    <div className="border p-4 rounded shadow">
      <h3 className="font-semibold">{title}</h3>
      <p>{formatINR(amount)} • {category}</p>
      <p className="text-sm text-gray-500">
        {new Date(date).toLocaleDateString()}
      </p>
    </div>
  );
}

export default ExpenseCard;
