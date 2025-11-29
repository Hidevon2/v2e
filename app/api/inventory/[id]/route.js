import { NextResponse } from 'next/server';
import pool from '../../../../lib/db';

// GET: Fetch single inventory record
export async function GET(request, { params }) {
  try {
    const { id } = params;
    const query = `
      SELECT 
        i.InventoryID,
        i.ProductID,
        p.ProductName,
        p.Flavor,
        p.Category,
        i.StockDate,
        i.CurrentStockLevel,
        i.ReorderPoint
      FROM Inventory i
      INNER JOIN Products p ON i.ProductID = p.ProductID
      WHERE i.InventoryID = ?
    `;

    const [rows] = await pool.query(query, [id]);
    
    if (rows.length === 0) {
      return NextResponse.json(
        { error: 'Inventory record not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(rows[0]);
  } catch (error) {
    console.error('Inventory GET Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch inventory record' },
      { status: 500 }
    );
  }
}

// PUT: Update inventory record
export async function PUT(request, { params }) {
  try {
    const { id } = params;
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
      UPDATE Inventory
      SET ProductID = ?, StockDate = ?, CurrentStockLevel = ?, ReorderPoint = ?
      WHERE InventoryID = ?
    `;

    const [result] = await pool.query(query, [
      ProductID,
      StockDate,
      CurrentStockLevel,
      ReorderPoint,
      id
    ]);

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: 'Inventory record not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: 'Inventory record updated successfully' });
  } catch (error) {
    console.error('Inventory PUT Error:', error);
    return NextResponse.json(
      { error: 'Failed to update inventory record' },
      { status: 500 }
    );
  }
}

// DELETE: Delete inventory record
export async function DELETE(request, { params }) {
  try {
    const { id } = params;
    const query = `DELETE FROM Inventory WHERE InventoryID = ?`;

    const [result] = await pool.query(query, [id]);

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: 'Inventory record not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: 'Inventory record deleted successfully' });
  } catch (error) {
    console.error('Inventory DELETE Error:', error);
    return NextResponse.json(
      { error: 'Failed to delete inventory record' },
      { status: 500 }
    );
  }
}

