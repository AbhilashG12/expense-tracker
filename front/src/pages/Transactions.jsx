import { useEffect, useState } from "react";
import axios from "axios";
import { saveAs } from "file-saver";
import { json2csvAsync   } from "json-2-csv";
import { jsPDF } from "jspdf";
// import blobStream from "blob-stream";
import AddTransaction from "../components/addTransactions";

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [updatedAmount, setUpdatedAmount] = useState("");
  const [updatedCategory, setUpdatedCategory] = useState("");
  const [updatedDescription, setUpdatedDescription] = useState("");

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await axios.get("http://localhost:8000/api/transactions", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setTransactions(res.data);
    } catch (error) {
      console.error("Error fetching transactions:", error);
    }
  };

  const deleteTransaction = async (id) => {
    try {
      await axios.delete(`http://localhost:8000/api/transactions/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      fetchTransactions();
    } catch (error) {
      console.error("Error deleting transaction:", error);
    }
  };

  const startEditing = (tx) => {
    setEditingTransaction(tx._id);
    setUpdatedAmount(tx.amount);
    setUpdatedCategory(tx.category);
    setUpdatedDescription(tx.description || "");
  };

  const updateTransaction = async () => {
    try {
      await axios.put(
        `http://localhost:8000/api/transactions/${editingTransaction}`,
        {
          amount: updatedAmount,
          category: updatedCategory,
          description: updatedDescription,
        },
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      );
      setEditingTransaction(null);
      fetchTransactions();
    } catch (error) {
      console.error("Error updating transaction:", error);
    }
  };

  // **Export as CSV**
  const exportCSV = async () => {
    try {
      const csv = await json2csvAsync(transactions);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      saveAs(blob, "transactions.csv");
    } catch (error) {
      console.error("Error exporting CSV:", error);
    }
  };

  // **Export as PDF**
  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Transaction Report", 105, 10, { align: "center" });
  
    let y = 20;
    transactions.forEach((tx, index) => {
      doc.setFontSize(12);
      doc.text(
        `${index + 1}. ${new Date(tx.date).toLocaleDateString()} - ${tx.type.toUpperCase()} - ₹${tx.amount} (${tx.category})`,
        10,
        y
      );
      y += 10;
    });
  
    doc.save("transactions.pdf");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center">
      <h2 className="text-2xl font-bold my-6">Transactions</h2>
      <AddTransaction onTransactionAdded={fetchTransactions} />

      {/* Export Buttons */}
      <div className="flex gap-4 mt-4">
        <button
          onClick={exportCSV}
          className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-all"
        >
          Export CSV
        </button>
        <button
          onClick={exportPDF}
          className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-all"
        >
          Export PDF
        </button>
      </div>

      <div className="overflow-x-auto w-full max-w-4xl mt-6">
        <table className="min-w-full bg-white shadow-md rounded-lg overflow-hidden">
          <thead className="bg-gray-200">
            <tr>
              <th className="py-2 px-4 text-left">Type</th>
              <th className="py-2 px-4 text-left">Amount</th>
              <th className="py-2 px-4 text-left">Category</th>
              <th className="py-2 px-4 text-left">Description</th>
              <th className="py-2 px-4 text-left">Date</th>
              <th className="py-2 px-4 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {transactions.length === 0 ? (
              <tr>
                <td
                  colSpan="6"
                  className="py-4 text-center text-gray-500"
                >
                  No transactions found.
                </td>
              </tr>
            ) : (
              transactions.map((tx) => (
                <tr key={tx._id} className="border-b hover:bg-gray-100">
                  {editingTransaction === tx._id ? (
                    <>
                      <td className="py-2 px-4">{tx.type.toUpperCase()}</td>
                      <td className="py-2 px-4">
                        <input
                          type="number"
                          value={updatedAmount}
                          onChange={(e) => setUpdatedAmount(e.target.value)}
                          className="border p-1 rounded w-20"
                        />
                      </td>
                      <td className="py-2 px-4">
                        <input
                          type="text"
                          value={updatedCategory}
                          onChange={(e) => setUpdatedCategory(e.target.value)}
                          className="border p-1 rounded w-32"
                        />
                      </td>
                      <td className="py-2 px-4">
                        <input
                          type="text"
                          value={updatedDescription}
                          onChange={(e) => setUpdatedDescription(e.target.value)}
                          className="border p-1 rounded w-40"
                        />
                      </td>
                      <td className="py-2 px-4">
                        {new Date(tx.date).toLocaleDateString()}
                      </td>
                      <td className="py-2 px-4">
                        <button
                          onClick={updateTransaction}
                          className="bg-green-500 text-white px-3 py-1 rounded"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingTransaction(null)}
                          className="bg-gray-400 text-white px-3 py-1 rounded ml-2"
                        >
                          Cancel
                        </button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="py-2 px-4">{tx.type.toUpperCase()}</td>
                      <td className="py-2 px-4">{tx.amount}</td>
                      <td className="py-2 px-4">{tx.category}</td>
                      <td className="py-2 px-4">{tx.description}</td>
                      <td className="py-2 px-4">
                        {new Date(tx.date).toLocaleDateString()}
                      </td>
                      <td className="py-2 px-4">
                        <button
                          onClick={() => startEditing(tx)}
                          className="bg-yellow-500 text-white px-3 py-1 rounded"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteTransaction(tx._id)}
                          className="bg-red-500 text-white px-3 py-1 rounded ml-2"
                        >
                          Delete
                        </button>
                      </td>
                    </>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Transactions;
