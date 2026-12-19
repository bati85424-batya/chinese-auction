export interface Present {
  id?: number;
  name: string;
  description: string;
  price: number;
  category: string;
  donorId: number;
  image: string;      // <--- להוסיף את זה!
  winnerName?: string;
  buyersCount: number;
}