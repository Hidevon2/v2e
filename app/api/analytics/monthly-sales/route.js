import { NextResponse } from 'next/server';
import pool from '../../../../lib/db';

export async function GET() {
  try {
    // The specific SQL Query requested in the prompt
    const query = `
      SELECT 
        DATE_FORMAT(SaleDate, '%Y-%m') AS SaleMonth, 
        SUM(QuantitySold * SalePrice) AS TotalRevenue
      FROM 
        Sales
      GROUP BY 
        SaleMonth
      ORDER BY 
        SaleMonth;
    `;

    const [rows] = await pool.query(query);

    return NextResponse.json(rows);
  } catch (error) {
    console.error('Database Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sales data' },
      { status: 500 }
    );
  }
}
