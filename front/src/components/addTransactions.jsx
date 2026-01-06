import { useState } from "react";

import PropTypes from "prop-types"; 

const AddTransaction = ({ onTransactionAdded }) => {
  const [type, setType] = useState("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
        console.error("No token found");
        return;
    }

    try {
        const res = await fetch("http://localhost:8000/api/transactions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`,
            },
            body: JSON.stringify({ amount, category, description, type, date: new Date().toISOString() }), 
        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.message || "Failed to add transaction");
        }

        console.log("Transaction added successfully:", data);

   
        onTransactionAdded(data);
        
    } catch (error) {
        console.error("Error adding transaction:", error);
    }
};


  

  return (
    <form onSubmit={handleSubmit} className="p-4 bg-white shadow-md rounded-md">
      <h3 className="text-lg font-bold mb-2">Add Transaction</h3>
      <select value={type} onChange={(e) => setType(e.target.value)} className="border p-2 rounded w-full">
        <option value="expense">Expense</option>
        <option value="income">Income</option>
      </select>
      <input type="number" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)}
        className="border p-2 rounded w-full mt-2" required />
      <input type="text" placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)}
        className="border p-2 rounded w-full mt-2" required />
      <input type="text" placeholder="Description (optional)" value={description} onChange={(e) => setDescription(e.target.value)}
        className="border p-2 rounded w-full mt-2" />
      <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded mt-2 w-full cursor-pointer">
        Add Transaction
      </button>
    </form>
  );
};


AddTransaction.propTypes = {
  onTransactionAdded: PropTypes.func.isRequired, 
};

export default AddTransaction;
