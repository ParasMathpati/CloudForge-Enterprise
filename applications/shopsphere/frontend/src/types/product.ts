export interface Product {
  id: number
  name: string
  price: number
  category: string
description: string | null
}

export interface CartItem extends Product {
  quantity: number
}
