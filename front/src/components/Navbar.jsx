import { Link } from "react-router-dom";
import { isAuthenticated, logout } from "../utils/auth";

const Navbar = () => {
  return (
    <nav className="bg-blue-500 p-4 shadow-md">
      <div className="container mx-auto flex justify-between items-center">
        <h1 className="text-white text-lg font-bold">Expense Tracker</h1>
        <div className="space-x-4">
          {isAuthenticated() ? (
            <>
              <Link to="/dashboard" className="text-white hover:underline">Dashboard</Link>
              <Link to="/transactions" className="text-white hover:underline">Transactions</Link>
              <button onClick={logout} className="text-white bg-red-500 px-4 py-1 rounded-md hover:bg-red-600 transition-all">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-white hover:underline">Login</Link>
              <Link to="/" className="text-white hover:underline">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
