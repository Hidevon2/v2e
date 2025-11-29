import { NextResponse } from 'next/server';
import pool from '../../../lib/db';

// GET: Fetch all sales records with product names
export async function GET() {
  try {
    // Check counts for debugging
    const countQuery = `SELECT COUNT(*) as count FROM Sales`;
    const [countResult] = await pool.query(countQuery);
    console.log('Sales count:', countResult[0]?.count);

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
        s.Channel,
        (s.QuantitySold * s.SalePrice) AS TotalAmount
      FROM Sales s
      INNER JOIN Products p ON s.ProductID = p.ProductID
      ORDER BY s.SaleDate DESC, s.SaleID DESC;
    `;

    const [rows] = await pool.query(query);
    console.log('Sales query result:', rows.length, 'records');
    
    return NextResponse.json(rows || []);
  } catch (error) {
    console.error('Sales GET Error:', error);
    console.error('Error details:', error.message, error.stack);
    return NextResponse.json(
      { error: `Failed to fetch sales data: ${error.message}` },
      { status: 500 }
    );
  }
}

// POST: Add new sales record
export async function POST(request) {
  try {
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
      INSERT INTO Sales (SaleDate, ProductID, QuantitySold, SalePrice, Channel)
      VALUES (?, ?, ?, ?, ?)
    `;

    const [result] = await pool.query(query, [
      SaleDate,
      ProductID,
      QuantitySold,
      SalePrice,
      Channel
    ]);

    return NextResponse.json(
      { 
        message: 'Sales record added successfully',
        SaleID: result.insertId 
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Sales POST Error:', error);
    return NextResponse.json(
      { error: `Failed to add sales record: ${error.message}` },
      { status: 500 }
    );
  }
}

