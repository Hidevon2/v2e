import { NextResponse } from 'next/server';
import pool from '../../../../lib/db';

// GET: Fetch single sales record
export async function GET(request, { params }) {
  try {
    const { id } = params;
    const query = `
      SELECT 
        s.SaleID,
        s.SaleDate,
        s.ProductID,
        p.ProductName,
        p.Flavor,
        p.Category,
        s.QuantitySold,
        s.SalePrice,
        s.Channel
      FROM Sales s
      INNER JOIN Products p ON s.ProductID = p.ProductID
      WHERE s.SaleID = ?
    `;

    const [rows] = await pool.query(query, [id]);
    
    if (rows.length === 0) {
      return NextResponse.json(
        { error: 'Sales record not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(rows[0]);
  } catch (error) {
    console.error('Sales GET Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sales record' },
      { status: 500 }
    );
  }
}

// PUT: Update sales record
export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    const { SaleDate, ProductID, QuantitySold, SalePrice, Channel } = body;

    // Validation
    if (!SaleDate || !ProductID || QuantitySold === undefined || !SalePrice || !Channel) {
      return NextResponse.json(
        { error: 'Missing required fields: SaleDate, ProductID, QuantitySold, SalePrice, Channel' },
        { status: 400 }
      );
    }

    // Validate Channel
    if (!['Online', 'Retail'].includes(Channel)) {
      return NextResponse.json(
        { error: 'Channel must be either "Online" or "Retail"' },
        { status: 400 }
      );
    }

    const query = `
      UPDATE Sales
      SET SaleDate = ?, ProductID = ?, QuantitySold = ?, SalePrice = ?, Channel = ?
      WHERE SaleID = ?
    `;

    const [result] = await pool.query(query, [
      SaleDate,
      ProductID,
      QuantitySold,
      SalePrice,
      Channel,
      id
    ]);

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: 'Sales record not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: 'Sales record updated successfully' });
  } catch (error) {
    console.error('Sales PUT Error:', error);
    return NextResponse.json(
      { error: `Failed to update sales record: ${error.message}` },
      { status: 500 }
    );
  }
}

// DELETE: Delete sales record
export async function DELETE(request, { params }) {
  try {
    const { id } = params;
    const query = `DELETE FROM Sales WHERE SaleID = ?`;

    const [result] = await pool.query(query, [id]);

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: 'Sales record not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: 'Sales record deleted successfully' });
  } catch (error) {
    console.error('Sales DELETE Error:', error);
    return NextResponse.json(
      { error: `Failed to delete sales record: ${error.message}` },
      { status: 500 }
    );
  }
}

