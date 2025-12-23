function ChartComponent({ totalAmount }) {
  // INR formatting function
  const formatINR = (amount) => {
    return amount.toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
    });
  };

  return (
    <div className="mt-6 p-6 border rounded shadow">
      <h2 className="font-bold mb-2">Chart Placeholder</h2>

      {/* Example usage of INR Formatting */}
      {totalAmount !== undefined && (
        <p className="text-lg font-semibold">
          Total Spent: {formatINR(totalAmount)}
        </p>
      )}

      <p>Charts will appear here.</p>
    </div>
  );
}

export default ChartComponent;
