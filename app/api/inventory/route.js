import { NextResponse } from 'next/server';
import pool from '../../../lib/db';

// GET: Fetch all inventory records with product names
export async function GET() {
  try {
    // First, check if Inventory table has any records
    const countQuery = `SELECT COUNT(*) as count FROM Inventory`;
    const [countResult] = await pool.query(countQuery);
    console.log('Inventory count:', countResult[0]?.count);

    // Check if Products table has records
    const productsCountQuery = `SELECT COUNT(*) as count FROM Products`;
    const [productsCountResult] = await pool.query(productsCountQuery);
    console.log('Products count:', productsCountResult[0]?.count);

    // Try with INNER JOIN first (preferred)
    let query = `
      SELECT 
        i.InventoryID,
        i.ProductID,
        p.ProductName,
        p.Flavor,
        p.Category,
        i.StockDate,
        i.CurrentStockLevel,
        i.ReorderPoint,
        CASE 
          WHEN i.CurrentStockLevel <= i.ReorderPoint THEN 'Low'
          WHEN i.CurrentStockLevel <= (i.ReorderPoint * 1.5) THEN 'Medium'
          ELSE 'Healthy'
        END AS StockStatus
      FROM Inventory i
      INNER JOIN Products p ON i.ProductID = p.ProductID
      ORDER BY i.StockDate DESC, p.ProductName;
    `;

    let [rows] = await pool.query(query);
    
    // If no results with INNER JOIN, check if there are orphaned inventory records
    if (rows.length === 0) {
      const orphanCheck = `SELECT COUNT(*) as count FROM Inventory i LEFT JOIN Products p ON i.ProductID = p.ProductID WHERE p.ProductID IS NULL`;
      const [orphanResult] = await pool.query(orphanCheck);
      if (orphanResult[0]?.count > 0) {
        console.warn(`Warning: ${orphanResult[0].count} inventory records have invalid ProductID references`);
      }
    }

    console.log('Inventory query result:', rows.length, 'records');
    
    // Return empty array if no records, not an error
    return NextResponse.json(rows || []);
  } catch (error) {
    console.error('Inventory GET Error:', error);
    console.error('Error details:', error.message, error.stack);
    return NextResponse.json(
      { error: `Failed to fetch inventory data: ${error.message}` },
      { status: 500 }
    );
  }
}

// POST: Add new inventory record
export async function POST(request) {
  try {
    const body = await request.json();
    const { ProductID, StockDate, CurrentStockLevel, ReorderPoint } = body;

    // Validation
    if (!ProductID || !StockDate || CurrentStockLevel === undefined || ReorderPoint === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields: ProductID, StockDate, CurrentStockLevel, ReorderPoint' },
        { status: 400 }
      );
    }

    const query = `
      INSERT INTO Inventory (ProductID, StockDate, CurrentStockLevel, ReorderPoint)
      VALUES (?, ?, ?, ?)
    `;

    const [result] = await pool.query(query, [
      ProductID,
      StockDate,
      CurrentStockLevel,
      ReorderPoint
    ]);

    return NextResponse.json(
      { 
        message: 'Inventory record added successfully',
        InventoryID: result.insertId 
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Inventory POST Error:', error);
    return NextResponse.json(
      { error: 'Failed to add inventory record' },
      { status: 500 }
    );
  }
}

