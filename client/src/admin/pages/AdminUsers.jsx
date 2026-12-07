import React from "react";
import "./AdminUsers.css";
import { useAuth } from "../../context/AuthContext";
import {
  getAllUsers,
  updateUserStatus,
} from "../../services/adminService";

const AdminUsers = () => {
  const { token } = useAuth();

  const [users, setUsers] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [actionError, setActionError] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [updatingUserId, setUpdatingUserId] = React.useState("");

  // Filter customers using name or email
  const filteredUsers = users.filter((user) => {
    const searchText = search.toLowerCase();

    return (
      user.name.toLowerCase().includes(searchText) ||
      user.email.toLowerCase().includes(searchText)
    );
  });

  // Fetch all customers
  React.useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getAllUsers(token);
        setUsers(response.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchUsers();
    } else {
      setError("Please log in as an administrator.");
      setLoading(false);
    }
  }, [token]);

  // Activate or deactivate a customer
  const handleUserStatusChange = async (user) => {
    const nextStatus = !user.isActive;

    const action = nextStatus ? "reactivate" : "deactivate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${user.name}'s account?`
    );

    if (!confirmed) return;

    try {
      setUpdatingUserId(user._id);
      setActionError("");

      const response = await updateUserStatus(
        token,
        user._id,
        nextStatus
      );

      // Update the customer status immediately
      setUsers((currentUsers) =>
        currentUsers.map((item) =>
          item._id === user._id
            ? { ...item, isActive: response.data.isActive }
            : item
        )
      );
    } catch (err) {
      setActionError(err.message);
    } finally {
      setUpdatingUserId("");
    }
  };

  return (
    <div className="admin-users">

      <div className="admin-users-header">
        <h1>User Management</h1>
        <p>View and manage your registered customers.</p>
      </div>

      <div className="users-stats">
        <div className="users-stat-card">
          <h3>Total Customers</h3>
          <p>{users.length}</p>
        </div>
      </div>

      <div className="users-search">
        <input
          type="text"
          placeholder="Search customers by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {actionError && (
        <p className="error-message">{actionError}</p>
      )}

      <div className="users-table-container">
        <table>
          <thead>
            <tr>
              <th>Customer Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Status</th>
              <th>Joined Date</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6">Loading customers...</td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan="6">{error}</td>
              </tr>
            ) : filteredUsers.length === 0 ? (
              <tr>
                <td colSpan="6">No customers found.</td>
              </tr>
            ) : (
              filteredUsers.map((user) => (
                <tr key={user._id}>
                  <td>{user.name}</td>

                  <td>{user.email}</td>

                  <td>{user.phone || "Not provided"}</td>

                  <td>
                    <span
                      className={`user-status ${
                        user.isActive ? "active" : "inactive"
                      }`}
                    >
                      {user.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td>
                    {new Date(user.createdAt).toLocaleDateString("en-IN")}
                  </td>

                  <td>
                    <button
                      type="button"
                      disabled={updatingUserId === user._id}
                      onClick={() => handleUserStatusChange(user)}
                    >
                      {updatingUserId === user._id
                        ? "Updating..."
                        : user.isActive
                        ? "Deactivate"
                        : "Reactivate"}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
};

export default AdminUsers;