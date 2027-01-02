
import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import "../styles/dashboard.css";

const AdminDashboard = () => {
    const { user, token } = useContext(AuthContext);
    const navigate = useNavigate();

    const [stats, setStats] = useState({
        totalOrders: 0,
        totalProducts: 0,
        totalUsers: 0,
        totalRevenue: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!user || user.role?.toLowerCase() !== "admin") {
            navigate("/", { replace: true });
            return;
        }

        const fetchStats = async () => {
            try {
                setLoading(true);

                const res = await fetch("/api/analytics", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const data = await res.json();

                if (!res.ok) {
                    throw new Error(
                        data.message || "Unable to fetch dashboard statistics"
                    );
                }

                setStats({
                    totalOrders: Number(data.totalOrders) || 0,
                    totalProducts: Number(data.totalProducts) || 0,
                    totalUsers: Number(data.totalUsers) || 0,
                    totalRevenue: Number(data.totalRevenue) || 0
                });

            } catch (err) {
                console.error("Dashboard error:", err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        if (token) {
            fetchStats();
        } else {
            setError("Authentication token not found.");
            setLoading(false);
        }

    }, [user, token, navigate]);

    // Dashboard statistics
    const cards = [
        {
            title: "Total Orders",
            value: stats.totalOrders,
            icon: "🛒",
            type: "orders"
        },
        {
            title: "Total Products",
            value: stats.totalProducts,
            icon: "📦",
            type: "products"
        },
        {
            title: "Total Users",
            value: stats.totalUsers,
            icon: "👤",
            type: "users"
        },
        {
            title: "Total Revenue",
            value: `₹${stats.totalRevenue.toFixed(2)}`,
            icon: "💳",
            type: "revenue"
        }
    ];

    // Existing administrative routes
    const actions = [
        {
            title: "Add Product",
            description: "Add new product to your store",
            icon: "📦",
            type: "add",
            path: "/admin/add-product"
        },
        {
            title: "Manage Products",
            description: "View and manage all products",
            icon: "🗃️",
            type: "products",
            path: "/admin/products"
        },
        {
            title: "Manage Orders",
            description: "View and manage customer orders",
            icon: "🛒",
            type: "orders",
            path: "/admin/Orders"
        },
        {
            title: "Users Directory",
            description: "View and manage all registered users",
            icon: "👥",
            type: "users",
            path: "/admin/user"
        }
    ];

    const navigation = [
        {
            title: "Dashboard",
            icon: "▦",
            path: "/admin",
            active: true
        },
        {
            title: "Add Product",
            icon: "▣",
            path: "/admin/add-product"
        },
        {
            title: "Manage Products",
            icon: "📦",
            path: "/admin/products"
        },
        {
            title: "Manage Orders",
            icon: "🛒",
            path: "/admin/Orders"
        },
        {
            title: "Users Directory",
            icon: "♙",
            path: "/admin/user"
        }
    ];

    return (
        <div className="admin-layout">

            {/* SIDEBAR */}
            <aside className="admin-sidebar">

                <div className="sidebar-navigation">

                    <p className="sidebar-label">MAIN MENU</p>

                    {navigation.map((item) => (
                        <button
                            key={item.path}
                            className={`sidebar-link ${item.active ? "active" : ""
                                }`}
                            onClick={() => navigate(item.path)}
                        >
                            <span className="sidebar-link-icon">
                                {item.icon}
                            </span>
                            <span>{item.title}</span>
                            {item.active && (
                                <span className="active-indicator" />
                            )}
                        </button>
                    ))}

                </div>

                {/* SIDEBAR STATISTICS */}
                <div className="sidebar-overview">

                    <p className="sidebar-label">STORE OVERVIEW</p>

                    {cards.map((card) => (
                        <div
                            key={card.title}
                            className={`sidebar-stat ${card.type}`}
                        >
                            <div className="sidebar-stat-icon">
                                {card.icon}
                            </div>

                            <div className="sidebar-stat-info">
                                <span>{card.title}</span>
                                <strong>
                                    {loading
                                        ? "..."
                                        : card.value}
                                </strong>
                            </div>
                        </div>
                    ))}

                </div>

                <div className="sidebar-footer">
                    <div className="sidebar-admin-avatar">
                        {user?.name?.charAt(0)?.toUpperCase() || "A"}
                    </div>

                    <div className="sidebar-admin-info">
                        <strong>{user?.name || "Admin User"}</strong>
                        <span>Administrator</span>
                    </div>
                </div>

            </aside>

            {/* MAIN CONTENT */}
            <main className="admin-main">

                {/* DASHBOARD HEADER */}
                <header className="admin-heading">

                    <div className="admin-heading-left">

                        <div className="admin-heading-logo">
                            <img
                                src="/NetMart_logo.png"
                                alt="NetMart Logo"
                            />
                        </div>

                        <div>
                            <h1>Admin Dashboard</h1>
                            <p>
                                Welcome back,{" "}
                                <strong>
                                    {user?.name || "Admin User"}
                                </strong>
                            </p>
                        </div>

                    </div>

                    <div className="admin-heading-right">
                        <span className="admin-online-dot" />
                        <span>Store Management</span>
                    </div>

                </header>

                {/* STORE OVERVIEW */}
                <section className="admin-section">

                    <div className="section-heading">
                        <div>
                            <h2>Store Overview</h2>
                            <p>
                                Monitor your store performance at a glance.
                            </p>
                        </div>

                        <span className="overview-badge">
                            LIVE OVERVIEW
                        </span>
                    </div>

                    {loading ? (

                        <div className="admin-message">
                            <div className="admin-spinner" />
                            Loading dashboard statistics...
                        </div>

                    ) : error ? (

                        <div className="admin-error">
                            {error}
                        </div>

                    ) : (

                        <div className="stats-grid">

                            {cards.map((card) => (
                                <div
                                    key={card.title}
                                    className={`stat-card ${card.type}`}
                                >

                                    <div className="stat-card-top">

                                        <div className="stat-icon">
                                            {card.icon}
                                        </div>

                                        <span className="stat-indicator">
                                            ●
                                        </span>

                                    </div>

                                    <div className="stat-content">
                                        <p>{card.title}</p>
                                        <h3>{card.value}</h3>
                                    </div>

                                    <div className="stat-decoration">
                                        {card.icon}
                                    </div>

                                </div>
                            ))}

                        </div>

                    )}

                </section>

                {/* ADMINISTRATIVE CONTROLS */}
                <section className="admin-controls">

                    <div className="section-heading controls-heading">
                        <div>
                            <h2>Administrative Controls</h2>
                            <p>
                                Manage your store operations from one place.
                            </p>
                        </div>
                    </div>

                    <div className="action-grid">

                        {actions.map((action) => (
                            <button
                                key={action.path}
                                className={`action-card ${action.type}`}
                                onClick={() => navigate(action.path)}
                            >

                                <div className="action-icon">
                                    {action.icon}
                                </div>

                                <h3>{action.title}</h3>

                                <p>{action.description}</p>

                                <div className="action-arrow">
                                    <span>→</span>
                                </div>

                            </button>
                        ))}

                    </div>

                </section>

                <footer className="admin-footer">
                    <p>
                        © {new Date().getFullYear()} NetMart.
                        Admin Management Panel.
                    </p>
                </footer>

            </main>

        </div>
    );
};

export default AdminDashboard;
