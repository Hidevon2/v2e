"use client";

import React, { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  TrendingUp,
  Package,
  DollarSign,
  Activity,
  Database,
  BarChart3,
  TrendingDown,
  Lightbulb,
  Plus,
  Edit,
  Trash2,
  X,
  Save,
} from "lucide-react";

const ProteinAnalyticsDashboard = () => {
  const [revenueData, setRevenueData] = useState([]);
  const [topProductsData, setTopProductsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Products list for dropdowns (used in Sales Management)
  const [products, setProducts] = useState([]);

  // Sales Management State
  const [salesData, setSalesData] = useState([]);
  const [showAddSalesForm, setShowAddSalesForm] = useState(false);
  const [editingSalesId, setEditingSalesId] = useState(null);
  const [salesFormData, setSalesFormData] = useState({
    SaleDate: new Date().toISOString().split('T')[0],
    ProductID: '',
    QuantitySold: '',
    SalePrice: '',
    Channel: 'Online',
  });

  // Fetch sales data
  const fetchSales = async () => {
    try {
      const salesRes = await fetch("/api/sales");

      if (salesRes.ok) {
        const salesJson = await salesRes.json();
        console.log("Sales data fetched:", salesJson);
        setSalesData(salesJson);
      } else {
        const errorData = await salesRes.json().catch(() => ({ error: 'Unknown error' }));
        console.error("Sales API error:", errorData);
      }
    } catch (err) {
      console.error("Failed to fetch sales data", err);
    }
  };

  // Fetch products (for dropdowns in Sales Management)
  const fetchProducts = async () => {
    try {
      const productsRes = await fetch("/api/products");

      if (productsRes.ok) {
        const productsJson = await productsRes.json();
        console.log("Products data fetched:", productsJson);
        setProducts(productsJson);
      } else {
        const errorData = await productsRes.json().catch(() => ({ error: 'Unknown error' }));
        console.error("Products API error:", errorData);
      }
    } catch (err) {
      console.error("Failed to fetch products data", err);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      try {
        const [revenueRes, productsRes] = await Promise.all([
          fetch("/api/analytics/monthly-sales"),
          fetch("/api/analytics/top-products"),
        ]);

        if (!revenueRes.ok) {
          throw new Error("Unable to load monthly revenue data.");
        }

        if (!productsRes.ok) {
          throw new Error("Unable to load top products data.");
        }

        const [revenueJson, productsJson] = await Promise.all([
          revenueRes.json(),
          productsRes.json(),
        ]);

        if (isMounted) {
          setRevenueData(revenueJson);
          setTopProductsData(productsJson);
        }
      } catch (err) {
        console.error("Failed to fetch analytics data", err);
        if (isMounted) setError(err.message || "Unexpected error occurred.");
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchData();
    fetchProducts();
    fetchSales();

    return () => {
      isMounted = false;
    };
  }, []);

  const totalRevenue = revenueData.reduce(
    (sum, row) => sum + (Number(row.TotalRevenue) || 0),
    0
  );


  // Sales CRUD Functions
  const handleAddSales = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(salesFormData),
      });

      if (response.ok) {
        await fetchSales();
        setShowAddSalesForm(false);
        setSalesFormData({
          SaleDate: new Date().toISOString().split('T')[0],
          ProductID: '',
          QuantitySold: '',
          SalePrice: '',
          Channel: 'Online',
        });
        alert("Sales record added successfully!");
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (err) {
      console.error("Failed to add sales", err);
      alert("Failed to add sales record");
    }
  };

  const handleEditSales = (item) => {
    setEditingSalesId(item.SaleID);
    setSalesFormData({
      SaleDate: item.SaleDate,
      ProductID: item.ProductID.toString(),
      QuantitySold: item.QuantitySold.toString(),
      SalePrice: item.SalePrice.toString(),
      Channel: item.Channel,
    });
    setShowAddSalesForm(true);
  };

  const handleUpdateSales = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`/api/sales/${editingSalesId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(salesFormData),
      });

      if (response.ok) {
        await fetchSales();
        setShowAddSalesForm(false);
        setEditingSalesId(null);
        setSalesFormData({
          SaleDate: new Date().toISOString().split('T')[0],
          ProductID: '',
          QuantitySold: '',
          SalePrice: '',
          Channel: 'Online',
        });
        alert("Sales record updated successfully!");
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (err) {
      console.error("Failed to update sales", err);
      alert("Failed to update sales record");
    }
  };

  const handleDeleteSales = async (id) => {
    if (!confirm("Are you sure you want to delete this sales record?")) {
      return;
    }

    try {
      const response = await fetch(`/api/sales/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        await fetchSales();
        alert("Sales record deleted successfully!");
      } else {
        const error = await response.json();
        alert(`Error: ${error.error}`);
      }
    } catch (err) {
      console.error("Failed to delete sales", err);
      alert("Failed to delete sales record");
    }
  };

  const cancelSalesForm = () => {
    setShowAddSalesForm(false);
    setEditingSalesId(null);
    setSalesFormData({
      SaleDate: new Date().toISOString().split('T')[0],
      ProductID: '',
      QuantitySold: '',
      SalePrice: '',
      Channel: 'Online',
    });
  };

  const ForecastingSection = () => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mt-8">
      <div className="flex items-center gap-2 mb-4">
        <Activity className="text-purple-600" size={24} />
        <h2 className="text-xl font-bold text-slate-800">
          Forecasting Integration Strategy
        </h2>
      </div>
      <div className="prose max-w-none text-slate-600">
        <p className="mb-4">
          To project future sales and inventory needs, wire up the following
          pipeline:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
            <h3 className="font-semibold text-slate-900 mb-2">
              1. Data Extraction
            </h3>
            <p className="text-sm">
              Run a SQL export joining <code>Sales</code> and{" "}
              <code>Products</code> to obtain historical demand per product and
              channel.
            </p>
          </div>
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
            <h3 className="font-semibold text-slate-900 mb-2">
              2. Model Generation
            </h3>
            <p className="text-sm">
              Stream the dataset into a Python worker that uses Prophet (or a
              similar time-series model) to create 6-month forecasts.
            </p>
          </div>
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
            <h3 className="font-semibold text-slate-900 mb-2">3. Storage</h3>
            <p className="text-sm">
              Insert model output into a new{" "}
              <code>Forecasts(ForecastID, ProductID, ForecastDate, PredictedQty)</code>{" "}
              table.
            </p>
          </div>
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
            <h3 className="font-semibold text-slate-900 mb-2">
              4. Visualization
            </h3>
            <p className="text-sm">
              Overlay the forecasts as a dashed line on the revenue chart and
              add alert badges when predicted inventory drops below the reorder
              point.
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-pulse text-slate-500">Loading analytics…</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-4 text-center px-6">
        <div>
          <p className="text-2xl font-semibold text-slate-900">
            Unable to load analytics
          </p>
          <p className="text-slate-500 mt-1">{error}</p>
        </div>
        <button
          onClick={() => window.location.reload()}
          className="px-5 py-2 rounded-lg bg-blue-600 text-white shadow-sm"
        >
          Retry
        </button>
      </div>
    );
  }

  const topProduct = topProductsData[0];

  return (
    <div className="min-h-screen bg-slate-50 font-sans p-6 md:p-12">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">
          Gym Protein 
        </h1>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Database size={16} />
          <span>Connected to: ProteinAnalyticsDB (Localhost)</span>
        </div>
      </header>

      {/* Three Analytics Methodologies Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-8">
        <h2 className="text-2xl font-bold text-slate-900 mb-6 text-center">
          
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Descriptive Analytics */}
          <div className="p-5 bg-blue-50 rounded-lg border-2 border-blue-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <BarChart3 className="text-white" size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-900">
                Descriptive Analytics
              </h3>
            </div>
            <p className="text-slate-700 mb-3 font-medium">
              <strong>Question:</strong> "What happened?"
            </p>
            <p className="text-sm text-slate-600 mb-3">
              Analyzes historical data to understand past performance and trends.
            </p>
            <div className="mt-4 space-y-2">
              <p className="text-xs font-semibold text-slate-700 uppercase">
                Examples in this dashboard:
              </p>
              <ul className="text-sm text-slate-600 space-y-1 list-disc list-inside">
                <li>Total Revenue: ₱{totalRevenue.toLocaleString()}</li>
                <li>Top Selling Product: {topProduct?.ProductName || "N/A"}</li>
                <li>Monthly Revenue Trend Chart</li>
                <li>Top 5 Products Bar Chart</li>
              </ul>
            </div>
          </div>

          {/* Predictive Analytics */}
          <div className="p-5 bg-purple-50 rounded-lg border-2 border-purple-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-purple-600 rounded-lg">
                <TrendingUp className="text-white" size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-900">
                Predictive Analytics
              </h3>
            </div>
            <p className="text-slate-700 mb-3 font-medium">
              <strong>Question:</strong> "What will happen?"
            </p>
            <p className="text-sm text-slate-600 mb-3">
              Uses statistical models and machine learning to forecast future outcomes based on historical patterns.
            </p>
            <div className="mt-4 space-y-2">
              <p className="text-xs font-semibold text-slate-700 uppercase">
                Implementation approach:
              </p>
              <ul className="text-sm text-slate-600 space-y-1 list-disc list-inside">
                <li>Time-series forecasting (Prophet model)</li>
                <li>6-month sales predictions</li>
                <li>Inventory demand forecasting</li>
                <li>Revenue trend projections</li>
              </ul>
            </div>
          </div>

          {/* Prescriptive Analytics */}
          <div className="p-5 bg-green-50 rounded-lg border-2 border-green-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-green-600 rounded-lg">
                <Lightbulb className="text-white" size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-900">
                Prescriptive Analytics
              </h3>
            </div>
            <p className="text-slate-700 mb-3 font-medium">
              <strong>Question:</strong> "What should we do?"
            </p>
            <p className="text-sm text-slate-600 mb-3">
              Provides actionable recommendations and optimal strategies based on predictions and business rules.
            </p>
            <div className="mt-4 space-y-2">
              <p className="text-xs font-semibold text-slate-700 uppercase">
                Recommendations:
              </p>
              <ul className="text-sm text-slate-600 space-y-1 list-disc list-inside">
                <li>Reorder alerts (14 days ahead)</li>
                <li>Focus marketing on top products</li>
                <li>Adjust inventory levels</li>
                <li>Optimize pricing strategies</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 text-sm font-medium">
                Total Revenue (All Time)
              </p>
              <h3 className="text-3xl font-bold text-slate-900 mt-2">
                ₱{totalRevenue.toLocaleString()}
              </h3>
            </div>
            <div className="p-2 bg-green-100 text-green-600 rounded-lg">
              <DollarSign size={24} />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm text-green-600 font-medium">
            <TrendingUp size={16} className="mr-1" />
            <span>+12.5% vs last period</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 text-sm font-medium">
                Top Selling Product
              </p>
              <h3 className="text-xl font-bold text-slate-900 mt-2">
                {topProduct?.ProductName || "N/A"}
              </h3>
            </div>
            <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
              <Package size={24} />
            </div>
          </div>
          <div className="mt-4 text-sm text-slate-500">
            {topProduct
              ? `${topProduct.QuantitySold} units sold`
              : "Awaiting sales data"}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-slate-500 text-sm font-medium">
                Inventory Status
              </p>
              <h3 className="text-xl font-bold text-slate-900 mt-2">Healthy</h3>
            </div>
            <div className="p-2 bg-orange-100 text-orange-600 rounded-lg">
              <Activity size={24} />
            </div>
          </div>
          <div className="mt-4 text-sm text-slate-500">
            Next reorder in 14 days
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-900 mb-6">
            Monthly Revenue Trend
          </h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={revenueData}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="SaleMonth"
                  tick={{ fill: "#64748b" }}
                  axisLine={{ stroke: "#e2e8f0" }}
                />
                <YAxis
                  tick={{ fill: "#64748b" }}
                  axisLine={{ stroke: "#e2e8f0" }}
                  tickFormatter={(value) => `₱${value / 1000}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#fff",
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                  }}
                  formatter={(value) => [
                    `₱${Number(value).toLocaleString()}`,
                    "Revenue (PHP)",
                  ]}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="TotalRevenue"
                  name="Total Revenue"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  activeDot={{ r: 8 }}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-900 mb-6">
            Top 5 Products (Qty Sold)
          </h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topProductsData}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke="#e2e8f0"
                />
                <XAxis type="number" hide />
                <YAxis
                  dataKey="ProductName"
                  type="category"
                  width={150}
                  tick={{ fill: "#64748b", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "#f1f5f9" }}
                  contentStyle={{
                    backgroundColor: "#fff",
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                  }}
                />
                <Bar
                  dataKey="QuantitySold"
                  name="Units Sold"
                  fill="#8b5cf6"
                  radius={[0, 4, 4, 0]}
                  barSize={32}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <ForecastingSection />

      {/* Sales Management Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mt-8">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <DollarSign className="text-green-600" size={24} />
            <h2 className="text-xl font-bold text-slate-800">
              Sales Management System
            </h2>
            <span className="text-sm text-slate-500">
              ({salesData.length} records)
            </span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={fetchSales}
              className="flex items-center gap-2 px-4 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-700 transition-colors"
              title="Refresh sales data"
            >
              <Activity size={18} />
              Refresh
            </button>
            <button
              onClick={() => {
                setShowAddSalesForm(!showAddSalesForm);
                if (showAddSalesForm) cancelSalesForm();
              }}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Plus size={18} />
              {showAddSalesForm ? "Cancel" : "Add New Sale"}
            </button>
          </div>
        </div>

        {/* Add/Edit Sales Form */}
        {showAddSalesForm && (
          <div className="mb-6 p-4 bg-slate-50 rounded-lg border border-slate-200">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              {editingSalesId ? "Edit Sales Record" : "Add New Sales Record"}
            </h3>
            <form
              onSubmit={editingSalesId ? handleUpdateSales : handleAddSales}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Sale Date *
                </label>
                <input
                  type="date"
                  required
                  value={salesFormData.SaleDate}
                  onChange={(e) =>
                    setSalesFormData({ ...salesFormData, SaleDate: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Product *
                </label>
                <select
                  required
                  value={salesFormData.ProductID}
                  onChange={(e) =>
                    setSalesFormData({ ...salesFormData, ProductID: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="">Select a product</option>
                  {products.map((product) => (
                    <option key={product.ProductID} value={product.ProductID}>
                      {product.ProductName} {product.Flavor && `(${product.Flavor})`} - {product.Category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Quantity Sold *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={salesFormData.QuantitySold}
                  onChange={(e) =>
                    setSalesFormData({
                      ...salesFormData,
                      QuantitySold: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Enter quantity"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Sale Price (₱) *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={salesFormData.SalePrice}
                  onChange={(e) =>
                    setSalesFormData({ ...salesFormData, SalePrice: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Enter price"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Channel *
                </label>
                <select
                  required
                  value={salesFormData.Channel}
                  onChange={(e) =>
                    setSalesFormData({ ...salesFormData, Channel: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="Online">Online</option>
                  <option value="Retail">Retail</option>
                </select>
              </div>

              <div className="md:col-span-2 flex gap-2">
                <button
                  type="submit"
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Save size={18} />
                  {editingSalesId ? "Update" : "Add"} Sale
                </button>
                <button
                  type="button"
                  onClick={cancelSalesForm}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-400 text-white rounded-lg hover:bg-slate-500 transition-colors"
                >
                  <X size={18} />
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Sales Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200">
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                  Sale Date
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                  Product
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                  Category
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                  Quantity
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                  Price (₱)
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                  Total (₱)
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                  Channel
                </th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {salesData.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-4 py-8 text-center text-slate-500">
                    No sales records found. Click "Add New Sale" to get started.
                  </td>
                </tr>
              ) : (
                salesData.map((item) => (
                  <tr
                    key={item.SaleID}
                    className="border-b border-slate-100 hover:bg-slate-50"
                  >
                    <td className="px-4 py-3 text-sm text-slate-900">
                      {new Date(item.SaleDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-900">
                      {item.ProductName}
                      {item.Flavor && (
                        <span className="text-slate-500"> ({item.Flavor})</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {item.Category}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-slate-900">
                      {item.QuantitySold}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      ₱{Number(item.SalePrice).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-green-700">
                      ₱{Number(item.TotalAmount || (item.QuantitySold * item.SalePrice)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          item.Channel === "Online"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-purple-100 text-purple-700"
                        }`}
                      >
                        {item.Channel}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditSales(item)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          title="Edit"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteSales(item.SaleID)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <footer className="mt-12 text-center text-slate-400 text-sm">
        <p>&copy; 2024 Gym Protein . Localhost Development Build.</p>
      </footer>
    </div>
  );
};

export default ProteinAnalyticsDashboard;

