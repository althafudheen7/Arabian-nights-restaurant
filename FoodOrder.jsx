import { useState } from "react";
import "./FoodOrder.css";

const menu = [
  { id: 1, name: "Chicken Mandi", category: "Mandi", price: 180 },
  { id: 2, name: "Al Faham Mandi", category: "Mandi", price: 250 },
  { id: 3, name: "Beef Mandi", category: "Mandi", price: 280 },
  { id: 4, name: "Mutton Mandi", category: "Mandi", price: 350 },
  { id: 5, name: "Jumbo Mandi", category: "Mandi", price: 450 },
  { id: 6, name: "Family Mandi", category: "Mandi", price: 799 },
  { id: 7, name: "Peri Peri Alfaham", category: "Grill", price: 250 },
  { id: 8, name: "Honey Alfaham", category: "Grill", price: 280 },
  { id: 9, name: "BBQ Chicken", category: "Grill", price: 220 },
  { id: 10, name: "Mixed Grill", category: "Grill", price: 399 },
  { id: 11, name: "Chicken Wings", category: "Starters", price: 160 },
  { id: 12, name: "French Fries", category: "Starters", price: 100 },
  { id: 13, name: "Chicken Nuggets", category: "Starters", price: 140 },
  { id: 14, name: "Mango Juice", category: "Drinks", price: 90 },
  { id: 15, name: "Fresh Lime", category: "Drinks", price: 50 },
  { id: 16, name: "Kunafa", category: "Desserts", price: 150 },
];

function FoodOrder() {
  const [cart, setCart] = useState([]);

  const addToCart = (food) => {
    setCart((current) => {
      const existing = current.find((item) => item.id === food.id);

      if (existing) {
        return current.map((item) =>
          item.id === food.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...current, { ...food, quantity: 1 }];
    });
  };

  const changeQuantity = (id, amount) => {
    setCart((current) =>
      current
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <div className="food-page">
      <header className="food-header">
        <h1>ARABIAN NIGHTS</h1>
        <p>EXPERIENCE THE ROYAL TASTE</p>
        <h2>Our Royal Menu</h2>
        <p>Freshly prepared. Rich in Arabian flavours.</p>
      </header>

      <main className="food-content">
        <section className="food-menu">
          {menu.map((food) => (
            <article className="food-card" key={food.id}>
              <div className="food-placeholder">
                {food.category}
              </div>

              <h3>{food.name}</h3>
              <p>₹{food.price}</p>

              <button onClick={() => addToCart(food)}>
                ADD TO CART
              </button>
            </article>
          ))}
        </section>

        <section className="cart-section">
          <h2>Your Cart</h2>

          {cart.length === 0 && <p>Your cart is empty.</p>}

          {cart.map((item) => (
            <div className="cart-item" key={item.id}>
              <span>{item.name}</span>
              <div>
                <button onClick={() => changeQuantity(item.id, -1)}>
                  -
                </button>
                <span> {item.quantity} </span>
                <button onClick={() => changeQuantity(item.id, 1)}>
                  +
                </button>
              </div>
            </div>
          ))}

          <h3>Total: ₹{total}</h3>
        </section>
      </main>
    </div>
  );
}

export default FoodOrder;