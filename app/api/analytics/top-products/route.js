import { NextResponse } from 'next/server';
import pool from '../../../../lib/db';

export async function GET() {
  try {
    const query = `
      SELECT 
        p.ProductName,
        SUM(s.QuantitySold) AS QuantitySold
      FROM Sales s
      INNER JOIN Products p ON p.ProductID = s.ProductID
      GROUP BY p.ProductID, p.ProductName
      ORDER BY QuantitySold DESC
      LIMIT 5;
    `;

    const [rows] = await pool.query(query);

    return NextResponse.json(rows);
  } catch (error) {
    console.error('Top Products DB Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch top product data' },
      { status: 500 }
    );
  }
}

