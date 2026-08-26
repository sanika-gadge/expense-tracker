import {
  useState,
  useMemo,
  useEffect,
  useRef,
  useCallback,
} from "react";
import "./App.css";

function App() {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState("");
  const [expenses, setExpenses] = useState(() => {
  const savedExpenses = localStorage.getItem("expenses");
  return savedExpenses ? JSON.parse(savedExpenses) : [];
});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const titleInputRef = useRef(null);

  // Fetch expenses from mock API
  useEffect(() => {
    const fetchExpenses = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "https://jsonplaceholder.typicode.com/posts?_limit=5"
        );

        if (!response.ok) {
          throw new Error("Failed to fetch expenses");
        }

        const data = await response.json();

        const apiExpenses = data.map((item) => ({
  id: "api-" + item.id,
  title: item.title,
  amount: item.id * 100,
  category: "API Expense",
  source: "api",
}));
        setExpenses((currentExpenses) => {
  return [...currentExpenses, ...apiExpenses];
});
      } catch (error) {
        setError("Unable to load expenses from API.");
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchExpenses();
  }, []);

  // Focus title input
  useEffect(() => {
    titleInputRef.current?.focus();
  }, []);
  useEffect(() => {
  localStorage.setItem("expenses", JSON.stringify(expenses));
}, [expenses]);

  // Calculate total
  const totalExpenses = useMemo(() => {
    return expenses.reduce(
      (total, expense) => total + expense.amount,
      0
    );
  }, [expenses]);
  const categoryTotals = useMemo(() => {
  return expenses.reduce((totals, expense) => {
    if (!totals[expense.category]) {
      totals[expense.category] = 0;
    }

    totals[expense.category] += expense.amount;

    return totals;
  }, {});
}, [expenses]);

  // Delete expense
  const deleteExpense = useCallback((id) => {
    setExpenses((currentExpenses) =>
      currentExpenses.filter((expense) => expense.id !== id)
    );
  }, []);
  const editExpense = useCallback((id) => {
  const expense = expenses.find((item) => item.id === id);

  if (!expense) return;

  setTitle(expense.title);
  setAmount(expense.amount);
  setCategory(expense.category);

  deleteExpense(id);

  titleInputRef.current?.focus();
}, [expenses, deleteExpense]);

  // Add expense
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!title || !amount || !category) {
      alert("Please fill all fields");
      return;
    }

    const newExpense = {
  id: Date.now(),
  title: title,
  amount: Number(amount),
  category: category,
  date: date,
  source: "user",
};

    setExpenses((currentExpenses) => [
      ...currentExpenses,
      newExpense,
    ]);

    setTitle("");
    setAmount("");
    setCategory("");
    setDate("");

    titleInputRef.current?.focus();
  };

  return (
    <div className="app">
      <div className="container">
        <h1>💰 Expense Tracker</h1>

        <p className="subtitle">
          Track and manage your daily expenses
        </p>

        <div className="card">
          <h2>Add Expense</h2>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Expense Title</label>

              <input
                ref={titleInputRef}
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter expense title"
              />
            </div>

            <div className="form-group">
              <label>Amount</label>

              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
              />
            </div>

            <div className="form-group">
              <label>Category</label>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">Select Category</option>
                <option value="Food">Food</option>
                <option value="Travel">Travel</option>
                <option value="Shopping">Shopping</option>
                <option value="Bills">Bills</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="form-group">
  <label>Date</label>

   <input
    type="date"
    value={date}
    onChange={(e) => setDate(e.target.value)}
  />
</div>

            <button className="add-button" type="submit">
              Add Expense
            </button>
          </form>
        </div>

        <div className="summary">
          <h2>Total Expenses</h2>

          <div className="total">
            ₹{totalExpenses}
          </div>
        </div>
        <div className="card">
  <h2>Category Summary</h2>

  {Object.entries(categoryTotals).map(
    ([category, total]) => (
      <p key={category}>
        <strong>{category}:</strong> ₹{total}
      </p>
    )
  )}
</div>

        <div className="card">
          <h2>Expense List</h2>

          {loading ? (
            <p className="empty">Loading expenses...</p>
          ) : error ? (
            <p className="empty">{error}</p>
          ) : expenses.length === 0 ? (
            <p className="empty">No expenses added yet.</p>
          ) : (
            <div className="expense-list">
              {expenses.map((expense) => (
                <div className="expense-item" key={expense.id}>
                  <div>
                    <h3>{expense.title}</h3>
                    <p>{expense.category}</p>
                    <p>{expense.date}</p>
                  </div>

            <div className="expense-right">
  <strong>₹{expense.amount}</strong>

  <button
    className="edit-button"
    onClick={() => editExpense(expense.id)}
  >
    Edit
  </button>

  <button
    className="delete-button"
    onClick={() => deleteExpense(expense.id)}
  >
    Delete
  </button>
</div>      



                    
                    
                  </div>
                
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
export default App;
