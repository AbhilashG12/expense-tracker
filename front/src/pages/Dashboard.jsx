import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";

const Dashboard = () => {
  const [transactions, setTransactions] = useState([]);
  const [budget, setBudget] = useState(20000);
  const [savingsGoal, setSavingsGoal] = useState(50000);
  const [recurringTransactions, setRecurringTransactions] = useState([
    
  ]);
  const [alerts, setAlerts] = useState([]);
  const [newRecurring, setNewRecurring] = useState({ name: "", amount: "", date: "" });

  const totalExpense = transactions
    .filter(tx => tx.amount < 0) 
    .reduce((acc, tx) => acc + Math.abs(tx.amount), 0);

  const totalIncome = transactions
    .filter(tx => tx.amount > 0) 
    .reduce((acc, tx) => acc + tx.amount, 0);


  const fetchTransactions = async () => {
    try {
      const res = await axios.get("http://localhost:8000/api/transactions", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      });
      setTransactions(res.data);
    } catch (error) {
      console.error("Error fetching transactions:", error);
    }
  };

  const checkUpcomingExpenses = useCallback(() => {
    const today = new Date();
    const upcomingAlerts = recurringTransactions.filter(tx => {
      const dueDate = new Date(tx.date);
      const daysLeft = (dueDate - today) / (1000 * 60 * 60 * 24);
      return daysLeft <= 5;
    });
    setAlerts(upcomingAlerts);
  }, [recurringTransactions]);

  useEffect(() => {
    fetchTransactions();
    checkUpcomingExpenses();
  }, [checkUpcomingExpenses]);


  const handleRecurringChange = (e) => {
    setNewRecurring({ ...newRecurring, [e.target.name]: e.target.value });
  };

 
  const addRecurringTransaction = () => {
    if (!newRecurring.name || !newRecurring.amount || !newRecurring.date) {
      alert("Please fill all fields.");
      return;
    }
    setRecurringTransactions([...recurringTransactions, { ...newRecurring, amount: Number(newRecurring.amount) }]);
    setNewRecurring({ name: "", amount: "", date: "" });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center p-6">
      <h2 className="text-4xl font-bold text-gray-800 mb-6">Dashboard</h2>
      

      {alerts.length > 0 && (
        <div className="bg-red-100 p-4 rounded-lg shadow-md w-full max-w-lg mb-4">
          <h3 className="text-lg font-semibold text-red-700">Upcoming Expenses:</h3>
          <ul>
            {alerts.map((alert, index) => (
              <li key={index} className="text-red-600">⚠ {alert.name} - ₹{alert.amount} due on {alert.date}</li>
            ))}
          </ul>
        </div>
      )}


      <div className="bg-white p-6 rounded-lg shadow-md text-center w-full max-w-lg mb-6">
        <h3 className="text-xl font-semibold">Set Recurring Transactions</h3>
        <div className="flex flex-col gap-2 mt-4">
          <input type="text" name="name" placeholder="Expense Name" value={newRecurring.name} onChange={handleRecurringChange} className="border p-2 rounded" />
          <input type="number" name="amount" placeholder="Amount" value={newRecurring.amount} onChange={handleRecurringChange} className="border p-2 rounded" />
          <input type="date" name="date" value={newRecurring.date} onChange={handleRecurringChange} className="border p-2 rounded" />
          <button onClick={addRecurringTransaction} className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-all">Add Recurring</button>
        </div>
      </div>

   
      <div className="grid md:grid-cols-2 gap-6 w-full max-w-4xl">
        <div className="bg-white p-6 rounded-lg shadow-md text-center">
          <h3 className="text-xl font-semibold">Monthly Budget</h3>
          <input type="number" value={budget} onChange={(e) => setBudget(Number(e.target.value))} className="border p-2 rounded w-40 mt-2" />
          {totalExpense > budget && <p className="text-red-500 mt-2">⚠ Budget exceeded!</p>}
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md text-center">
          <h3 className="text-xl font-semibold">Savings Goal</h3>
          <input type="number" value={savingsGoal} onChange={(e) => setSavingsGoal(Number(e.target.value))} className="border p-2 rounded w-40 mt-2" />
          <p className="mt-2">Saved: ₹{totalIncome - totalExpense} / ₹{savingsGoal}</p>
        </div>
      </div>


      <div className="grid md:grid-cols-2 gap-6 w-full max-w-4xl mt-6">
        <div className="bg-white p-6 rounded-lg shadow-md text-center">
          <h3 className="text-xl font-semibold mb-4">Income vs Expense</h3>
          <PieChart width={300} height={300}>
            <Pie data={[{ name: "Income", value: totalIncome }, { name: "Expense", value: totalExpense }]} cx="50%" cy="50%" outerRadius={80} dataKey="value">
              <Cell fill="#4CAF50" />
              <Cell fill="#FF5733" />
            </Pie>
            <Tooltip />
          </PieChart>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md text-center">
          <h3 className="text-xl font-semibold mb-4">Spending Trends</h3>
          <LineChart width={400} height={250} data={transactions.map(tx => ({ date: new Date(tx.date).toLocaleDateString(), amount: tx.amount }))}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="amount" stroke="#82ca9d" />
          </LineChart>
        </div>
      </div>

      <Link to="/transactions" className="bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition-all mt-8">View Transactions</Link>
    </div>
  );
};

export default Dashboard;
