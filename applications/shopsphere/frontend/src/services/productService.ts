import type { Product } from '../types/product'

const API_URL = 'http://localhost:5000/api/products'

export async function getProducts(): Promise<Product[]> {
  const response = await fetch(API_URL)

  if (!response.ok) {
    throw new Error(`Failed to fetch products: ${response.status}`)
  }

  return response.json() as Promise<Product[]>
}
