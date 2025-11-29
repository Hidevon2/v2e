import { NextResponse } from 'next/server';
import pool from '../../../lib/db';

// GET: Fetch all products (for dropdowns in inventory forms)
export async function GET() {
  try {
    const query = `SELECT ProductID, ProductName, Flavor, Category FROM Products ORDER BY ProductName, Flavor`;
    const [rows] = await pool.query(query);
    return NextResponse.json(rows);
  } catch (error) {
    console.error('Products GET Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}

